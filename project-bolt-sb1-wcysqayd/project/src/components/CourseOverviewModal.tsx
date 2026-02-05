import { X, Clock, BarChart, BookOpen, Award } from 'lucide-react';
import { Course } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { useState } from 'react';
import { useRouter } from './Router';

interface CourseOverviewModalProps {
  course: Course | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function CourseOverviewModal({ course, isOpen, onClose }: CourseOverviewModalProps) {
  const { user, profile } = useAuth();
  const { navigate } = useRouter();
  const [enrolling, setEnrolling] = useState(false);

  if (!isOpen || !course) return null;

  const difficultyColors = {
    beginner: 'bg-emerald-100 text-emerald-700',
    intermediate: 'bg-teal-100 text-teal-700',
    advanced: 'bg-blue-100 text-blue-700',
  };

  const handleEnroll = async () => {
    if (!user || profile?.role !== 'student') return;

    setEnrolling(true);
    try {
      const { error } = await supabase
        .from('enrollments')
        .insert([
          {
            student_id: user.id,
            course_id: course.id,
          },
        ]);

      if (error) throw error;

      onClose();
      navigate('/dashboard');
    } catch (error) {
      console.error('Error enrolling:', error);
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-slideUp">
        <div className="relative h-64 bg-gradient-to-br from-emerald-400 to-teal-500">
          {course.image_url ? (
            <img
              src={course.image_url}
              alt={course.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen className="w-24 h-24 text-white opacity-50" />
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 text-gray-700 hover:bg-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="absolute bottom-4 left-6">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyColors[course.difficulty]}`}>
              {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
            </span>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="w-5 h-5 text-emerald-500" />
              <div>
                <p className="text-xs text-gray-500">Duration</p>
                <p className="font-semibold">{course.duration_weeks} weeks</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <BookOpen className="w-5 h-5 text-teal-500" />
              <div>
                <p className="text-xs text-gray-500">Modules</p>
                <p className="font-semibold">80 modules</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <BarChart className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500">Level</p>
                <p className="font-semibold">{course.difficulty}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Award className="w-5 h-5 text-yellow-500" />
              <div>
                <p className="text-xs text-gray-500">Certificate</p>
                <p className="font-semibold">Yes</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-2">About this course</h3>
            <p className="text-gray-600 leading-relaxed">{course.description}</p>
          </div>

          {course.field && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-2">Field</h3>
              <span className="inline-block px-3 py-1 bg-gray-100 rounded-full text-sm font-medium text-gray-700">
                {course.field.name}
              </span>
            </div>
          )}

          {user && profile?.role === 'student' && (
            <button
              onClick={handleEnroll}
              disabled={enrolling}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white py-4 rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {enrolling ? 'Enrolling...' : 'Enroll Now'}
            </button>
          )}

          {!user && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-center">
              <p className="text-amber-800">Please sign in to enroll in this course</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
