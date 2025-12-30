import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UserPlus, Trash2, Edit, Upload, Loader2, AlertCircle } from 'lucide-react';
import { studentApi, faceEmbeddingApi } from '@/db/api';
import { supabase } from '@/db/supabase';
import { compressImage, validateImageFile, sanitizeFilename, formatFileSize } from '@/lib/imageUtils';
import { loadFaceApiModels, detectFaces, descriptorToArray } from '@/lib/faceRecognition';
import { useToast } from '@/hooks/use-toast';
import type { Student } from '@/types';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  // Form state
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [branch, setBranch] = useState('');
  const [section, setSection] = useState('');
  const [year, setYear] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState('');

  useEffect(() => {
    loadStudents();
    loadFaceApiModels();
  }, []);

  const loadStudents = async () => {
    try {
      const data = await studentApi.getAllStudents();
      setStudents(data);
    } catch (err) {
      console.error('Failed to load students:', err);
      toast({
        title: 'Error',
        description: 'Failed to load students',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter((file) => {
      if (!validateImageFile(file)) {
        toast({
          title: 'Invalid File',
          description: `${file.name} is not a valid image file`,
          variant: 'destructive',
        });
        return false;
      }
      return true;
    });
    setSelectedFiles(validFiles);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setUploadProgress('');

    try {
      // Create or update student
      const studentData = {
        full_name: fullName,
        age: Number.parseInt(age),
        branch,
        section,
        year: Number.parseInt(year),
        user_id: null,
      };

      let student: Student | null;
      if (editingStudent) {
        student = await studentApi.updateStudent(editingStudent.id, studentData);
        setUploadProgress('Student updated');
      } else {
        student = await studentApi.createStudent(studentData);
        setUploadProgress('Student created');
      }

      if (!student) {
        throw new Error('Failed to create/update student');
      }

      // Process and upload images
      if (selectedFiles.length > 0) {
        setUploadProgress(`Processing ${selectedFiles.length} images...`);

        for (let i = 0; i < selectedFiles.length; i++) {
          const file = selectedFiles[i];
          setUploadProgress(`Processing image ${i + 1}/${selectedFiles.length}...`);

          // Compress image
          const compressedFile = await compressImage(file);
          const finalSize = formatFileSize(compressedFile.size);
          
          if (compressedFile.size < file.size) {
            toast({
              title: 'Image Compressed',
              description: `${file.name} compressed to ${finalSize}`,
            });
          }

          // Upload to Supabase Storage
          const filename = sanitizeFilename(`${student.id}_${Date.now()}_${i}.webp`);
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('uymqmqxycciuhifnvnwa_student_images')
            .upload(filename, compressedFile);

          if (uploadError) throw uploadError;

          // Get public URL
          const { data: urlData } = supabase.storage
            .from('uymqmqxycciuhifnvnwa_student_images')
            .getPublicUrl(filename);

          // Extract face embedding
          setUploadProgress(`Extracting face data from image ${i + 1}...`);
          const img = new Image();
          img.src = URL.createObjectURL(compressedFile);
          await new Promise((resolve) => {
            img.onload = resolve;
          });

          const detections = await detectFaces(img);
          if (detections.length > 0) {
            const descriptor = descriptorToArray(detections[0].descriptor);
            
            // Save face embedding
            await faceEmbeddingApi.createEmbedding({
              student_id: student.id,
              embedding: descriptor,
              image_url: urlData.publicUrl,
            });
          } else {
            toast({
              title: 'No Face Detected',
              description: `No face found in ${file.name}`,
              variant: 'destructive',
            });
          }
        }
      }

      toast({
        title: 'Success',
        description: `Student ${editingStudent ? 'updated' : 'registered'} successfully`,
      });

      resetForm();
      setDialogOpen(false);
      loadStudents();
    } catch (err) {
      console.error('Failed to save student:', err);
      toast({
        title: 'Error',
        description: 'Failed to save student',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      setUploadProgress('');
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.full_name);
    setAge(student.age.toString());
    setBranch(student.branch);
    setSection(student.section);
    setYear(student.year.toString());
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
      await studentApi.deleteStudent(id);
      toast({
        title: 'Success',
        description: 'Student deleted successfully',
      });
      loadStudents();
    } catch (err) {
      console.error('Failed to delete student:', err);
      toast({
        title: 'Error',
        description: 'Failed to delete student',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setEditingStudent(null);
    setFullName('');
    setAge('');
    setBranch('');
    setSection('');
    setYear('');
    setSelectedFiles([]);
    setUploadProgress('');
  };

  return (
    <div className="container mx-auto p-4 xl:p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Student Management</h1>
          <p className="text-muted-foreground">Add, edit, and manage student records</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="w-4 h-4 mr-2" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingStudent ? 'Edit Student' : 'Register New Student'}</DialogTitle>
              <DialogDescription>
                {editingStudent ? 'Update student information' : 'Enter student details and upload photos for face recognition'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      disabled={uploading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      min="1"
                      max="150"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      required
                      disabled={uploading}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="branch">Branch *</Label>
                    <Input
                      id="branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      placeholder="e.g., Computer Science"
                      required
                      disabled={uploading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="section">Section *</Label>
                    <Input
                      id="section"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      placeholder="e.g., A"
                      required
                      disabled={uploading}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Year *</Label>
                    <Select value={year} onValueChange={setYear} required disabled={uploading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1st Year</SelectItem>
                        <SelectItem value="2">2nd Year</SelectItem>
                        <SelectItem value="3">3rd Year</SelectItem>
                        <SelectItem value="4">4th Year</SelectItem>
                        <SelectItem value="5">5th Year</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="photos">Student Photos {!editingStudent && '*'}</Label>
                  <Input
                    id="photos"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileSelect}
                    disabled={uploading}
                    required={!editingStudent}
                  />
                  <p className="text-xs text-muted-foreground">
                    Upload 1-10 clear photos of the student's face. Images will be automatically compressed if needed.
                  </p>
                  {selectedFiles.length > 0 && (
                    <div className="text-sm text-muted-foreground">
                      {selectedFiles.length} file(s) selected
                    </div>
                  )}
                </div>
                {uploadProgress && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{uploadProgress}</AlertDescription>
                  </Alert>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={uploading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingStudent ? 'Update' : 'Register'} Student
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Students</CardTitle>
          <CardDescription>Total: {students.length} students</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : students.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No students registered yet</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Section</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-medium">{student.full_name}</TableCell>
                      <TableCell>{student.age}</TableCell>
                      <TableCell>{student.branch}</TableCell>
                      <TableCell>{student.section}</TableCell>
                      <TableCell>{student.year}</TableCell>
                      <TableCell>
                        {student.user_id ? (
                          <Badge variant="secondary">Self-Registered</Badge>
                        ) : (
                          <Badge variant="outline">Admin-Added</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(student)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(student.id)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
