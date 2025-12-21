-- Create attendance status enum
CREATE TYPE public.attendance_status AS ENUM ('present', 'half', 'absent');

-- Create supervisors table (device-based identity)
CREATE TABLE public.supervisors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create workers table
CREATE TABLE public.workers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supervisor_id UUID REFERENCES public.supervisors(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  daily_wage NUMERIC NOT NULL DEFAULT 0,
  active BOOLEAN DEFAULT true NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create attendance table
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID REFERENCES public.workers(id) ON DELETE CASCADE NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status attendance_status NOT NULL DEFAULT 'absent',
  wage_paid NUMERIC NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE(worker_id, date)
);

-- Create advances table
CREATE TABLE public.advances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_id UUID REFERENCES public.workers(id) ON DELETE CASCADE NOT NULL,
  amount NUMERIC NOT NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.supervisors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advances ENABLE ROW LEVEL SECURITY;

-- RLS Policies for supervisors (public access since no auth)
CREATE POLICY "Allow public read supervisors" ON public.supervisors FOR SELECT USING (true);
CREATE POLICY "Allow public insert supervisors" ON public.supervisors FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update supervisors" ON public.supervisors FOR UPDATE USING (true);

-- RLS Policies for workers (public access)
CREATE POLICY "Allow public read workers" ON public.workers FOR SELECT USING (true);
CREATE POLICY "Allow public insert workers" ON public.workers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update workers" ON public.workers FOR UPDATE USING (true);
CREATE POLICY "Allow public delete workers" ON public.workers FOR DELETE USING (true);

-- RLS Policies for attendance (public access)
CREATE POLICY "Allow public read attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow public insert attendance" ON public.attendance FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update attendance" ON public.attendance FOR UPDATE USING (true);
CREATE POLICY "Allow public delete attendance" ON public.attendance FOR DELETE USING (true);

-- RLS Policies for advances (public access)
CREATE POLICY "Allow public read advances" ON public.advances FOR SELECT USING (true);
CREATE POLICY "Allow public insert advances" ON public.advances FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update advances" ON public.advances FOR UPDATE USING (true);
CREATE POLICY "Allow public delete advances" ON public.advances FOR DELETE USING (true);

-- Create indexes for performance
CREATE INDEX idx_workers_supervisor ON public.workers(supervisor_id);
CREATE INDEX idx_workers_active ON public.workers(active);
CREATE INDEX idx_attendance_worker ON public.attendance(worker_id);
CREATE INDEX idx_attendance_date ON public.attendance(date);
CREATE INDEX idx_advances_worker ON public.advances(worker_id);