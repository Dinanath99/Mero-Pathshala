import test from "node:test";
import assert from "node:assert/strict";
import { Course } from "../models/course.model.js";
import { User } from "../models/user.model.js";
import { CoursePurchase } from "../models/coursePurchase.model.js";
import { editCourse, getCreatorCourses, togglePublishCourse } from "../controllers/course.controller.js";
import { getAllPurchasedCourse } from "../controllers/coursePurchase.controller.js";
import bcrypt from "bcryptjs";
import { Enrollment } from "../models/enrollment.model.js";
import { login, register, updateProfile } from "../controllers/user.controller.js";

function response() {
  return {
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

const request = (role = "instructor") => ({
  id: "teacher", user: { role }, params: { courseId: "course" }, body: {},
});

for (const role of ["admin", "instructor"]) {
  test(`${role} sees the correct courses and sales`, async t => {
    let scope, sales;
    t.mock.method(Course, "find", filter => {
      scope = filter;
      return { sort: () => [] };
    });
    t.mock.method(Course, "distinct", (field, filter) => {
      assert.equal(field, "_id");
      assert.deepEqual(filter, {creator: "teacher"});
      return ["own"];
    });
    t.mock.method(CoursePurchase, "find", filter => {
      sales = filter;
      return { select: () => ({ populate: () => [] }) };
    });
    const res = response();
    await getCreatorCourses(request(role), res);
    assert.equal(res.code, 200);
    assert.deepEqual(scope, role === "admin" ? {} : { creator: "teacher" });
    await getAllPurchasedCourse(request(role), res);
    assert.equal(res.code, 200);
    assert.deepEqual(sales, role === "admin" ? {status:"completed"} :
      { status:"completed", courseId: { $in: ["own"] } });
  });
}

test("partial course saves preserve missing fields and support free pricing", async t => {
  t.mock.method(Course, "findById", async () => ({creator:"teacher"}));
  let fields;
  t.mock.method(Course, "findByIdAndUpdate", async (_, update) => { fields = update.$set; return fields; });
  const res = response();
  await editCourse({...request(), body:{coursePrice:"0",courseTitle:"  Python  "}},res);
  assert.equal(res.code,200);
  assert.deepEqual(fields,{coursePrice:0,courseTitle:"Python"});
});

test("invalid prices, blank titles and invalid levels never overwrite a course", async t => {
  t.mock.method(Course, "findById", async () => ({creator:"teacher"}));
  const save = t.mock.method(Course, "findByIdAndUpdate", async () => null);
  for (const body of [{coursePrice:-1},{coursePrice:""},{courseTitle:" "},{courseLevel:"invalid"}]) {
    const res=response();
    await editCourse({...request(),body},res);
    assert.equal(res.code,400);
  }
  assert.equal(save.mock.callCount(),0);
});

test("instructors cannot edit another instructor's course, admins can", async t => {
  t.mock.method(Course, "findById", async () => ({creator:"other"}));
  t.mock.method(Course, "findByIdAndUpdate", async () => ({}));
  for (const role of ["instructor","admin"]) {
    const res=response();
    await editCourse({...request(role),body:{category:"Docker"}},res);
    assert.equal(res.code,role==="admin" ? 200 : 403);
  }
});

test("publishing a draft with no lectures is blocked", async t => {
  t.mock.method(Course,"findById",async()=>({creator:"teacher",lectures:[]}));
  const res=response();
  await togglePublishCourse({...request(),query:{publish:"true"}},res);
  assert.equal(res.code,400);
});

test("profile changes can clear a job title and never change the account role", async t => {
  t.mock.method(User, "findById", async () => ({name:"Original"}));
  let fields;
  t.mock.method(User, "findByIdAndUpdate", (_, update) => {
    fields=update;
    return {select: () => fields};
  });
  const res=response();
  await updateProfile({...request(),body:{name:"  Studio  ",jobTitle:"",role:"admin"}},res);
  assert.equal(res.code,200);
  assert.deepEqual(fields,{name:"Studio",jobTitle:""});
});

test("public registration cannot create an admin", async () => {
  const res=response();
  await register({body:{name:"Test",email:"test@example.invalid",password:"example",role:"admin"}},res);
  assert.equal(res.code,400);
});

test("existing admins sign in with the stored role and a cookie", async t => {
  const password = "local-test-fixture";
  const user = new User({
    name: "Administrator", email: "admin@example.invalid", role: "admin",
    password: await bcrypt.hash(password, 4)
  });
  t.mock.method(User, "findOne", async () => user);
  t.mock.method(Enrollment, "find", async () => []);
  const previous = process.env.SECRET_KEY;
  process.env.SECRET_KEY = "local-test-secret";
  t.after(() => {
    if (previous === undefined) delete process.env.SECRET_KEY;
    else process.env.SECRET_KEY = previous;
  });
  const res = response();
  res.cookie = function(name, value, options) {
    this.session = { name, httpOnly: options.httpOnly, issued: Boolean(value) };
    return this;
  };
  await login({body:{email:user.email,password}},res);
  assert.equal(res.code,200);
  assert.equal(res.body.user.role,"admin");
  assert.equal(res.body.user.password,undefined);
  assert.deepEqual(res.session,{name:"token",httpOnly:true,issued:true});
});

test("repeated registration points to login without creating another user", async t => {
  t.mock.method(User,"findOne",async () => ({role:"instructor"}));
  const create = t.mock.method(User,"create",async () => null);
  const res = response();
  await register({body:{name:"QA",email:"qa@example.invalid",password:"test-pass",role:"instructor"}},res);
  assert.equal(res.body.code,"ACCOUNT_EXISTS");
  assert.equal(create.mock.callCount(),0);
});
