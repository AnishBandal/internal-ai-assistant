import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, ShieldCheck, AlertCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { authAPI } from "@/lib/api"

export default function AdminLogin() {
    const [isRegisterMode, setIsRegisterMode] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [name, setName] = useState("")
    const [companyName, setCompanyName] = useState("")
    const [companyEmail, setCompanyEmail] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()
    const { toast } = useToast()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        try {
            const response = await authAPI.login(email, password)
            
            if (response.success) {
                // Store token and user data
                localStorage.setItem('token', response.data.token)
                localStorage.setItem('user', JSON.stringify(response.data.user))
                
                toast({
                    title: "Login Successful",
                    description: "Welcome back, Admin!",
                })
                
                navigate("/admin")
            }
        } catch (err: any) {
            const message = err.response?.data?.message || "Invalid email or password"
            setError(message)
            toast({
                title: "Login Failed",
                description: message,
                variant: "destructive",
            })
        } finally {
            setIsLoading(false)
        }
    }

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        try {
            const response = await authAPI.register({
                name,
                email,
                password,
                companyName,
                companyEmail,
                role: 'admin'
            })
            
            if (response.success) {
                // Store token and user data
                localStorage.setItem('token', response.data.token)
                localStorage.setItem('user', JSON.stringify(response.data.user))
                
                toast({
                    title: "Registration Successful",
                    description: "Welcome to PolicyPal AI!",
                })
                
                navigate("/admin")
            }
        } catch (err: any) {
            const message = err.response?.data?.message || "Registration failed. Please try again."
            setError(message)
            toast({
                title: "Registration Failed",
                description: message,
                variant: "destructive",
            })
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">

            {/* LEFT BRANDING PANEL */}
            <div className="hidden md:flex flex-col justify-center items-center bg-green-600 text-white px-10">
                <div className="flex items-center gap-3 mb-6">
                    <ShieldCheck size={40} />
                    <h1 className="text-3xl font-bold">PolicyPal AI</h1>
                </div>

                <p className="text-center max-w-md text-green-100">
                    Your private AI assistant for HR policies, SOPs, and internal company knowledge.
                </p>

                <div className="mt-10 text-sm text-green-200">
                    Secure • Private • Company-only AI
                </div>
            </div>

            {/* RIGHT LOGIN/REGISTER FORM */}
            <div className="flex items-center justify-center px-6 py-8">
                <Card className="w-full max-w-md shadow-xl border">
                    <CardHeader className="space-y-2">
                        <CardTitle className="text-2xl font-bold text-center">
                            {isRegisterMode ? "Create Admin Account" : "Admin Login"}
                        </CardTitle>
                        <CardDescription className="text-center">
                            {isRegisterMode 
                                ? "Register your company to get started" 
                                : "Sign in to manage documents and AI assistant"}
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={isRegisterMode ? handleRegister : handleLogin} className="space-y-4">
                            {/* Error Message */}
                            {error && (
                                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md text-red-800 text-sm">
                                    <AlertCircle size={16} />
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Register Mode Fields */}
                            {isRegisterMode && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="John Doe"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="companyName">Company Name</Label>
                                        <Input
                                            id="companyName"
                                            type="text"
                                            placeholder="ACME Corp"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="companyEmail">Company Email</Label>
                                        <Input
                                            id="companyEmail"
                                            type="email"
                                            placeholder="contact@company.com"
                                            value={companyEmail}
                                            onChange={(e) => setCompanyEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                </>
                            )}

                            {/* Email */}
                            <div className="space-y-2">
                                <Label htmlFor="email">{isRegisterMode ? "Your Admin Email" : "Email"}</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="admin@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Password */}
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder={isRegisterMode ? "Min. 8 characters with uppercase, lowercase & number" : "Enter your password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-2.5 text-muted-foreground"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <Button
                                type="submit"
                                className="w-full bg-green-600 hover:bg-green-700"
                                disabled={isLoading}
                            >
                                {isLoading 
                                    ? (isRegisterMode ? "Creating Account..." : "Logging in...") 
                                    : (isRegisterMode ? "Create Account" : "Login")}
                            </Button>

                            {/* Toggle Mode */}
                            <p className="text-center text-sm text-muted-foreground">
                                {isRegisterMode ? (
                                    <>
                                        Already have an account?{" "}
                                        <span 
                                            className="text-green-600 hover:underline cursor-pointer"
                                            onClick={() => {
                                                setIsRegisterMode(false)
                                                setError("")
                                                setName("")
                                                setCompanyName("")
                                                setCompanyEmail("")
                                            }}
                                        >
                                            Login here
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        New company?{" "}
                                        <span 
                                            className="text-green-600 hover:underline cursor-pointer"
                                            onClick={() => {
                                                setIsRegisterMode(true)
                                                setError("")
                                            }}
                                        >
                                            Create admin account
                                        </span>
                                    </>
                                )}
                            </p>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
