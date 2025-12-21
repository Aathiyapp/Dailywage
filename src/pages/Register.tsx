
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';

export default function Register() {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId || !password) {
            toast.error('Please fill in all fields');
            return;
        }
        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setIsLoading(true);
        try {
            const email = `${userId}@dailyworker.app`;

            // 1. Sign Up (or detect existing)
            const { data: signUpData, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (authError) {
                // If user exists, ignore and try login
                if (authError.message.includes('already registered') || authError.status === 422) {
                    console.log("User exists, proceeding to login...");
                } else {
                    throw authError;
                }
            }

            // 2. Force Login (Get Session)
            // Even if signUp was successful, if "Confirm Email" is technically on, session might be null.
            // But we know the user exists now (or was just created).
            // We TRY to login to see if we can get a token.
            const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (loginError) {
                // If login fails, catch specific "Email not confirmed" error
                if (loginError.message.includes("Email not confirmed")) {
                    toast.error("Supabase is blocking login. You MUST disable 'Confirm Email' in Supabase Dashboard -> Auth -> Providers -> Email.");
                    throw new Error("Email confirmation still enabled in Supabase.");
                }
                throw loginError;
            }

            if (loginError) throw loginError;
            if (!loginData.session) throw new Error("No session created. Disable Email Confirmation in Supabase.");

            // 3. Create Supervisor Profile (Upsert to be safe)
            const { error: dbError } = await supabase
                .from('supervisors')
                .upsert({
                    id: loginData.user.id,
                    username: userId,
                    device_id: `auth_${userId}_${crypto.randomUUID()}`
                }, { onConflict: 'id', ignoreDuplicates: true });

            if (dbError) {
                console.error("Profile error:", dbError);
                toast.error("Account created but profile failed: " + dbError.message);
            } else {
                toast.success('Registration successful!');
            }

            navigate('/');

        } catch (error: any) {
            toast.error(error.message || 'Error registering');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Create Supervisor Account</CardTitle>
                    <CardDescription>Enter a User ID and Password to manage your workers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="userId">User ID</Label>
                            <Input
                                id="userId"
                                placeholder="e.g. supervisor1"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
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
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? 'Creating Account...' : 'Register'}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 hover:underline">
                            Login
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
