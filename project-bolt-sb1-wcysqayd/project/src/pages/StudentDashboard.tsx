import { useState, useEffect } from 'react';
import { BookOpen, Award, TrendingUp, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Course, Enrollment } from '../types';
import { useRouter } from '../components/Router';

interface EnrollmentWithCourse extends Enrollment {
  course: Course;
}

interface ProgressStats {
  totalModules: number;
  completedModules: number;
  percentage: number;
}

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const { navigate } = useRouter();
  const [enrollments, setEnrollments] = useState<EnrollmentWithCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [progressStats, setProgressStats] = useState<Record<string, ProgressStats>>({});

  useEffect(() => {
    if (user) {
      loadEnrollments();
    }
  }, [user]);

  async function loadEnrollments() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          course:courses(
            *,
            field:fields(*)
          )
        `)
        .eq('student_id', user.id)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;

      setEnrollments(data || []);

      for (const enrollment of data || []) {
        await loadProgress(enrollment.course_id);
      }
    } catch (error) {
      console.error('Error loading enrollments:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadProgress(courseId: string) {
    if (!user) return;

    try {
      const { data: weeks } = await supabase
        .from('weeks')
        .select('id')
        .eq('course_id', courseId);

      if (!weeks) return;

      const { data: modules } = await supabase
        .from('modules')
        .select('id')
        .in(
          'week_id',
          weeks.map((w) => w.id)
        );

      const totalModules = modules?.length || 0;

      const { data: progress } = await supabase
        .from('progress')
        .select('*')
        .eq('student_id', user.id)
        .eq('completed', true)
        .in(
          'module_id',
          modules?.map((m) => m.id) || []
        );

      const completedModules = progress?.length || 0;
      const percentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

      setProgressStats((prev) => ({
        ...prev,
        [courseId]: {
          totalModules,
          completedModules,
          percentage,
        },
      }));
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  }

  const handleCourseClick = (courseId: string) => {
    navigate(`/learn/${courseId}`);
  };

  if (!profile || profile.role !== 'student') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Access denied. Student role required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="mb-12 animate-slideDown">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome back, {profile.full_name}!
          </h1>
          <p className="text-xl text-gray-600">Continue your learning journey</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">{enrollments.length}</h3>
            <p className="text-gray-600">Enrolled Courses</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-teal-600" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {Object.values(progressStats).filter((p) => p.percentage === 100).length}
            </h3>
            <p className="text-gray-600">Completed Courses</p>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-1">
              {Object.values(progressStats).filter((p) => p.percentage === 100).length}
            </h3>
            <p className="text-gray-600">Certificates Earned</p>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h2>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-xl p-6 shadow-md animate-pulse">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-2 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : enrollments.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {enrollments.map((enrollment) => {
                const stats = progressStats[enrollment.course_id] || {
                  totalModules: 0,
                  completedModules: 0,
                  percentage: 0,
                };

                return (
                  <div
                    key={enrollment.id}
                    onClick={() => handleCourseClick(enrollment.course_id)}
                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
                  >
                    <div className="relative h-40 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-t-xl overflow-hidden">
                      {enrollment.course.image_url ? (
                        <img
                          src={enrollment.course.image_url}
                          alt={enrollment.course.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-white opacity-50" />
                        </div>
                      )}
                    </div>

                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                        {enrollment.course.title}
                      </h3>

                      <div className="flex items-center space-x-2 text-sm text-gray-600 mb-4">
                        <Clock className="w-4 h-4" />
                        <span>{enrollment.course.duration_weeks} weeks</span>
                      </div>

                      <div className="mb-2">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-semibold text-emerald-600">{stats.percentage}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                            style={{ width: `${stats.percentage}%` }}
                          ></div>
                        </div>
                      </div>

                      <p className="text-xs text-gray-500">
                        {stats.completedModules} of {stats.totalModules} modules completed
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-12 text-center shadow-md">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No courses yet</h3>
              <p className="text-gray-600 mb-6">Start learning by enrolling in a course</p>
              <button
                onClick={() => navigate('/courses')}
                className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                Browse Courses
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
