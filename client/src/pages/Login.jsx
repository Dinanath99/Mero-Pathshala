import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLoginUserMutation, useRegisterUserMutation } from "@/features/api/authApi";

const Login = () => {
  const [signupInput, setSignupInput] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const [loginInput, setLoginInput] = useState({
    email: "",
    password: "",
  });

  const [tab, setTab] = useState("login");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [
    registerUser,
    { isLoading: registerIsLoading },
  ] = useRegisterUserMutation();
  const [loginUser, { isLoading: loginIsLoading }] = useLoginUserMutation();

  const changeInputHandler = (e, type) => {
    const { name, value } = e.target;
    if (type === "signup") {
      setSignupInput({ ...signupInput, [name]: value });
    } else {
      setLoginInput({ ...loginInput, [name]: value });
    }
  };

  const handleRegistration = async (type) => {
    const inputData = type === "signup" ? signupInput : loginInput;

    if (!inputData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputData.email.trim())) {
      toast.error("Invalid email");
      return;
    }

    if (!inputData.password || (type === "signup" && inputData.password.length < 6)) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (type === "signup" && !signupInput.name.trim()) {
      toast.error("Name is required");
      return;
    }

    if (type === "signup" && !["student", "instructor"].includes(inputData.role)) {
      toast.error("Please select a valid role");
      return;
    }

    const email = inputData.email.trim();
    if (type === "signup") {
      try {
        await registerUser({ ...inputData, email, name: inputData.name.trim() }).unwrap();
      } catch (error) {
        if (error.data?.code === "ACCOUNT_EXISTS") {
          setLoginInput({ email, password: "" });
          setTab("login");
        }
        toast.error(error.data?.message || "Could not confirm registration. Try signing in.");
        return;
      }
      setSignupInput({ name: "", email: "", password: "", role: "student" });
      setLoginInput({ email, password: "" });
      setTab("login");
    }
    try {
      await loginUser({ email, password: inputData.password }).unwrap();
    } catch (error) {
      toast.error(type === "signup" ? "Account created. Please sign in." :
        error.data?.message || "Unable to sign in. Please retry.");
    }
  };

  return (
    <div className="flex items-center w-full justify-center mt-20">
      <Tabs value={tab} onValueChange={setTab} className="w-full max-w-[400px] px-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="signup">Signup</TabsTrigger>
          <TabsTrigger value="login">Login</TabsTrigger>

        </TabsList>

        {/* Signup Tab */}
        <TabsContent value="signup">
          <Card>
            <CardHeader>
              <CardTitle>Signup</CardTitle>
              <CardDescription>Choose a student or instructor account.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="space-y-1">
                <Label>Name</Label>
                <Input
                  type="text"
                  name="name"
                  value={signupInput.name}
                  onChange={(e) => changeInputHandler(e, "signup")}
                  placeholder="Eg. Dinanath"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  value={signupInput.email}
                  onChange={(e) => changeInputHandler(e, "signup")}
                  placeholder="Eg. example@gmail.com"
                  required
                />
              </div>
              <div className="space-y-1 relative">
                <Label>Password</Label>
                <Input
                  type={showSignupPassword ? "text" : "password"}
                  name="password"
                  value={signupInput.password}
                  onChange={(e) => changeInputHandler(e, "signup")}
                  placeholder="Password"
                  required
                />
                <span
                  onClick={() => setShowSignupPassword((prev) => !prev)}
                  className="absolute right-3 top-9 cursor-pointer text-gray-500"
                >
                  {showSignupPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </span>
              </div>
              <div className="space-y-1">
                <Label>Role</Label>
                <Select
                  value={signupInput.role}
                  onValueChange={(value) =>
                    setSignupInput({ ...signupInput, role: value })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="instructor">Instructor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled={registerIsLoading || loginIsLoading} onClick={() => handleRegistration("signup")}>
                {registerIsLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                  </>
                ) : "Signup"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Login Tab */}
        <TabsContent value="login">
          <Card>
            <CardHeader>
              <CardTitle>Login</CardTitle>
              <CardDescription>Sign in with your email and password.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="space-y-1">
                <Label>Email</Label>
                <Input
                  type="email"
                  name="email"
                  value={loginInput.email}
                  onChange={(e) => changeInputHandler(e, "login")}
                  placeholder="Eg. user@example.com"
                  required
                />
              </div>
              <div className="space-y-1 relative">
                <Label>Password</Label>
                <Input
                  type={showLoginPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  onKeyDown={e => { if (e.key === "Enter" && !loginIsLoading) handleRegistration("login"); }}
                  value={loginInput.password}
                  onChange={(e) => changeInputHandler(e, "login")}
                  placeholder="Password"
                  required
                />
                <span
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  className="absolute right-3 top-9 cursor-pointer text-gray-500"
                >
                  {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </span>
              </div>
            </CardContent>
            <CardFooter>
              <Button disabled={loginIsLoading} onClick={() => handleRegistration("login")}>
                {loginIsLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Please wait
                  </>
                ) : "Login"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
};

export default Login;