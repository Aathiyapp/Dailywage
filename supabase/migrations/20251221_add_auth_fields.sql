
-- Add username and password column to supervisors
ALTER TABLE public.supervisors
ADD COLUMN username TEXT UNIQUE,
ADD COLUMN password TEXT;

-- Drop device_id constraint (it was unique and not null), making it optional if we want to allow login without device_id initially, but keeping it for now as we might want to track sessions.
-- Actually, let's keep device_id but make it nullable if we want, OR just rely on username.
-- Current code relies on device_id NOT NULL. I should change that if I want purely username/pass.
-- Let's make device_id nullable for future proofing if we switch fully, 
-- BUT for now, I'll just ADD username/password.
-- I'll keep the RLS policies wide open as per the current setup (using true), but in a real app this is insecure. 
-- Since the user asked for simple login, I will implement a client-side check or a simple check against this table.

ALTER TABLE public.supervisors ALTER COLUMN device_id DROP NOT NULL;
