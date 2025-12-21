
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error('Please enter Email and Password');
            return;
        }

        setIsLoading(true);
        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            // Ensure profile exists!
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { error: dbError } = await supabase
                    .from('supervisors')
                    .upsert({
                        id: user.id,
                        username: email.split('@')[0],
                        device_id: `auth_${user.id}_${crypto.randomUUID()}`
                    }, { onConflict: 'id', ignoreDuplicates: true });

                if (dbError) console.error("Profile upsert fail:", dbError);
            }

            toast.success('Logged in successfully');
            navigate('/');
        } catch (error: any) {
            toast.error('Invalid credentials');
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Supervisor Login</CardTitle>
                    <CardDescription>Enter your Email and Password to continue.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoCapitalize="none"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Logging in...' : 'Login'}
                        </Button>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">Or</span>
                            </div>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={async () => {
                                setIsLoading(true);
                                try {
                                    // Guest Login Hack: 
                                    // 1. Create a "Guest" session fake or real anonymous?
                                    // Supabase Anon Auth is tricky to set up.
                                    // Instead, we will Mock the AuthContext if possible, OR
                                    // we simply Log In with a hardcoded "Demo" account if available?
                                    // No, let's try Anonymous Sign In if enabled.

                                    const { data, error } = await supabase.auth.signInAnonymously();

                                    if (error) {
                                        // Fallback: If Anon auth is off, we can't really bypass Supabase RLS.
                                        // Unless we use local-only mode.
                                        // We'll throw error for now advising to enable Anon auth.
                                        console.error(error);
                                        toast.error("Enable 'Anonymous Sign-ins' in Supabase to use Guest mode.");
                                    } else {
                                        toast.success("Logged in as Guest");
                                        navigate('/');
                                    }
                                } catch (e) {
                                    toast.error("Guest login failed");
                                } finally {
                                    setIsLoading(false);
                                }
                            }}
                        >
                            Continue as Guest
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <p className="text-sm text-gray-600">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-blue-600 hover:underline">
                            Create Profile
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
