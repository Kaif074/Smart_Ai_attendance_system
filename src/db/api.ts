import { supabase } from './supabase';
import type { Profile, Student, FaceEmbedding, Attendance, AttendanceWithStudent } from '@/types';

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

  async getStudentByUserId(userId: string): Promise<Student | null> {
    const { data, error} = await supabase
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
    // Use edge function to properly delete student and associated user account
    const { data, error } = await supabase.functions.invoke('delete-student', {
      body: JSON.stringify({ studentId: id }),
    });

    if (error) {
      const errorMsg = await error?.context?.text();
      console.error('Edge function error in delete-student:', errorMsg || error?.message);
      throw new Error(errorMsg || error?.message || 'Failed to delete student');
    }

    if (data?.error) {
      throw new Error(data.error);
    }
  }
};

// Face Embedding API
export const faceEmbeddingApi = {
  async getAllEmbeddings(): Promise<FaceEmbedding[]> {
    const { data, error } = await supabase
      .from('face_embeddings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async getEmbeddingsByStudentId(studentId: string): Promise<FaceEmbedding[]> {
    const { data, error } = await supabase
      .from('face_embeddings')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return Array.isArray(data) ? data : [];
  },

  async createEmbedding(embedding: Omit<FaceEmbedding, 'id' | 'created_at'>): Promise<FaceEmbedding | null> {
    const { data, error } = await supabase
      .from('face_embeddings')
      .insert(embedding)
      .select()
      .maybeSingle();
    
    if (error) throw error;
    return data;
  },

  async deleteEmbedding(id: string): Promise<void> {
    const { error } = await supabase
      .from('face_embeddings')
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
