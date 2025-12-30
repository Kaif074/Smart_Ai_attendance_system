import { supabase } from './supabase';
import type { Profile, Student, Attendance, AttendanceWithStudent } from '@/types';

// Profile API
export const profileApi = {
  async getCurrentProfile(): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', (await supabase.auth.getUser()).data.user?.id)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async getAllProfiles(): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  }
};

// Student API
export const studentApi = {
  async getAllStudents(): Promise<Student[]> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getStudentById(id: string): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async getStudentByStudentId(studentId: string): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('student_id', studentId)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async getStudentByUserId(userId: string): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .insert(student)
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async updateStudent(id: string, updates: Partial<Student>): Promise<Student | null> {
    const { data, error } = await supabase
      .from('students')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async deleteStudent(id: string): Promise<void> {
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};

// Attendance API
export const attendanceApi = {
  async getAllAttendance(): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:students!inner(*)
      `)
      .order('date', { ascending: false })
      .order('time', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAttendanceByDate(date: string): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:students!inner(*)
      `)
      .eq('date', date)
      .order('time', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAttendanceByDateRange(startDate: string, endDate: string): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:students!inner(*)
      `)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })
      .order('time', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getAttendanceByStudentUserId(userId: string): Promise<AttendanceWithStudent[]> {
    const { data, error } = await supabase
      .from('attendance')
      .select(`
        *,
        student:students!inner(user_id)
      `)
      .eq('student.user_id', userId)
      .order('date', { ascending: false })
      .order('time', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async checkAttendanceExists(studentId: string, date: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('attendance')
      .select('id')
      .eq('student_id', studentId)
      .eq('date', date)
      .maybeSingle();
    
    if (error) throw error;
    return !!data;
  },

  async markAttendanceByStudentId(studentIdValue: string): Promise<Attendance | null> {
    // First get the student by student_id
    const student = await studentApi.getStudentByStudentId(studentIdValue);
    if (!student) {
      throw new Error('Student not found');
    }

    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0];
    
    // Check if already marked
    const exists = await this.checkAttendanceExists(student.id, today);
    if (exists) {
      throw new Error('Attendance already marked for today');
    }

    const { data, error } = await supabase
      .from('attendance')
      .insert({
        student_id: student.id,
        date: today,
        time: now
      })
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async markAttendance(studentId: string): Promise<Attendance | null> {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0];
    
    const { data, error } = await supabase
      .from('attendance')
      .insert({
        student_id: studentId,
        date: today,
        time: now
      })
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async deleteAttendance(id: string): Promise<void> {
    const { error } = await supabase
      .from('attendance')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }
};
