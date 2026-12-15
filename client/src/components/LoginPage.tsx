import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useNavigate } from "react-router-dom"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import '../App.css'
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";

const GoogleLoginButton = () => {
  const navigate = useNavigate();

  const handleSuccess = async (credentialResponse: { credential?: string }) => {
    if (!credentialResponse.credential) {
      alert("Google did not return a login credential. Please try again.");
      return;
    }

    try {
      interface DecodedToken {
        sub: string;
        name: string;
        email: string;
      }

      const decoded = jwtDecode<DecodedToken>(credentialResponse.credential);
      const response = await axios.post(`${API_URL}/api/save-google-id`, {
        googleId: decoded.sub,
        name: decoded.name,
        email: decoded.email,
      });

      console.log("Google login response:", response.data);
      navigate("/listof");
    } catch (error) {
      console.error("Google login failed:", error);
      alert("Google login failed. Please check the backend and try again.");
    }
  };

  return (
    <GoogleLogin
      onSuccess={handleSuccess}
      onError={() => alert("Google login was cancelled or blocked. Check authorized JavaScript origins in Google Cloud.")}
      auto_select={false}
      context="signin"
    />
  );
};

export default function LoginPage({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLoginEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_URL}/api/login-email-user`, {
        email,
        password,
      });

      console.log("Login response:", response.data);
      navigate("/listof");
    } catch (error) {
      console.error("Login failed:", error);

      if (axios.isAxiosError(error)) {
        alert(error.response?.data?.error || "Unable to reach the server. Make sure the backend is running.");
      } else {
        alert("Login failed. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between">
            <p className="text-2xl">Lapify.com</p>
            <img src="/Picture1.png" alt="Lapify" className="h-14 w-14" />
          </CardTitle>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>Enter your email below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLoginEvent} className="grid gap-4">
            <div className="flex flex-col gap-6">
              <div className="grid gap-3">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="grid gap-3">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-3">
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Logging in..." : "Login"}
                </Button>
                <div className="flex items-center justify-center">
                  <GoogleLoginButton />
                </div>
              </div>
            </div>

            <div className="mt-4 text-center text-sm">
              Don&apos;t have an account?{" "}
              <button type="button" className="underline underline-offset-4" onClick={() => navigate("/signup")}>
                Sign up
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
