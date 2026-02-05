import { useState, useEffect } from 'react';
import { CheckCircle, Circle, Play, FileText, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Course, Week, Module, Assignment } from '../types';

interface CourseLearningProps {
  courseId: string;
}

interface WeekWithModules extends Week {
  modules: Module[];
  assignment?: Assignment;
}

export default function CourseLearning({ courseId }: CourseLearningProps) {
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [weeks, setWeeks] = useState<WeekWithModules[]>([]);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [activeWeek, setActiveWeek] = useState<number>(0);

  useEffect(() => {
    if (courseId && user) {
      loadCourseContent();
      loadProgress();
    }
  }, [courseId, user]);

  async function loadCourseContent() {
    try {
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseError) throw courseError;
      setCourse(courseData);

      const { data: weeksData, error: weeksError } = await supabase
        .from('weeks')
        .select('*')
        .eq('course_id', courseId)
        .order('week_number');

      if (weeksError) throw weeksError;

      const weeksWithContent = await Promise.all(
        (weeksData || []).map(async (week) => {
          const { data: modulesData } = await supabase
            .from('modules')
            .select('*')
            .eq('week_id', week.id)
            .order('module_number');

          const { data: assignmentData } = await supabase
            .from('assignments')
            .select('*')
            .eq('week_id', week.id)
            .eq('type', 'weekly')
            .maybeSingle();

          return {
            ...week,
            modules: modulesData || [],
            assignment: assignmentData || undefined,
          };
        })
      );

      setWeeks(weeksWithContent);
      if (weeksWithContent.length > 0 && weeksWithContent[0].modules.length > 0) {
        setSelectedModule(weeksWithContent[0].modules[0]);
      }
    } catch (error) {
      console.error('Error loading course content:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadProgress() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('progress')
        .select('module_id')
        .eq('student_id', user.id)
        .eq('completed', true);

      if (error) throw error;

      setCompletedModules(new Set(data?.map((p) => p.module_id) || []));
    } catch (error) {
      console.error('Error loading progress:', error);
    }
  }

  async function toggleModuleCompletion(moduleId: string) {
    if (!user) return;

    const isCompleted = completedModules.has(moduleId);

    try {
      if (isCompleted) {
        await supabase
          .from('progress')
          .delete()
          .eq('student_id', user.id)
          .eq('module_id', moduleId);

        setCompletedModules((prev) => {
          const next = new Set(prev);
          next.delete(moduleId);
          return next;
        });
      } else {
        await supabase.from('progress').insert([
          {
            student_id: user.id,
            module_id: moduleId,
            completed: true,
            completed_at: new Date().toISOString(),
          },
        ]);

        setCompletedModules((prev) => new Set([...prev, moduleId]));
      }
    } catch (error) {
      console.error('Error toggling module completion:', error);
    }
  }

  const calculateWeekProgress = (week: WeekWithModules) => {
    const total = week.modules.length;
    const completed = week.modules.filter((m) => completedModules.has(m.id)).length;
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse text-gray-600">Loading course content...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Course not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="w-80 bg-white shadow-lg overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-2">{course.title}</h2>
          <p className="text-sm text-gray-600">{weeks.length} weeks</p>
        </div>

        <div className="p-4">
          {weeks.map((week, weekIndex) => {
            const progress = calculateWeekProgress(week);

            return (
              <div key={week.id} className="mb-4">
                <button
                  onClick={() => setActiveWeek(activeWeek === weekIndex ? -1 : weekIndex)}
                  className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-gray-900">Week {week.week_number}</h3>
                    <span className="text-xs text-emerald-600 font-semibold">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </button>

                {activeWeek === weekIndex && (
                  <div className="ml-2 mt-2 space-y-1">
                    {week.modules.map((module) => {
                      const isCompleted = completedModules.has(module.id);
                      const isSelected = selectedModule?.id === module.id;

                      return (
                        <button
                          key={module.id}
                          onClick={() => setSelectedModule(module)}
                          className={`w-full flex items-center space-x-2 p-2 rounded-lg text-sm transition-colors ${
                            isSelected ? 'bg-emerald-50 text-emerald-700' : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          )}
                          <Play className="w-3 h-3 flex-shrink-0" />
                          <span className="flex-1 text-left truncate">{module.title}</span>
                        </button>
                      );
                    })}

                    {week.assignment && (
                      <button
                        className="w-full flex items-center space-x-2 p-2 rounded-lg text-sm hover:bg-gray-50 text-gray-700 transition-colors"
                      >
                        <FileText className="w-4 h-4 flex-shrink-0" />
                        <span className="flex-1 text-left truncate">Assignment</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {selectedModule ? (
          <div className="max-w-4xl mx-auto p-8">
            <div className="bg-white rounded-xl shadow-md p-8 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{selectedModule.title}</h1>
              {selectedModule.description && (
                <p className="text-gray-600 mb-6">{selectedModule.description}</p>
              )}

              <div className="bg-gray-900 rounded-lg aspect-video flex items-center justify-center mb-6">
                <Play className="w-16 h-16 text-white opacity-50" />
                <p className="text-white ml-4">Video Player</p>
              </div>

              <div className="flex items-center justify-between mb-6">
                <div className="text-sm text-gray-600">
                  Duration: {selectedModule.duration_minutes} minutes
                </div>
                <button
                  onClick={() => toggleModuleCompletion(selectedModule.id)}
                  className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                    completedModules.has(selectedModule.id)
                      ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg'
                  }`}
                >
                  {completedModules.has(selectedModule.id) ? 'Completed ✓' : 'Mark as Complete'}
                </button>
              </div>

              {selectedModule.transcript && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Transcript</h3>
                  <div className="prose max-w-none text-gray-600">
                    <p>{selectedModule.transcript}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl p-6 text-white">
              <div className="flex items-center space-x-3 mb-2">
                <Award className="w-6 h-6" />
                <h3 className="text-xl font-bold">Keep Learning!</h3>
              </div>
              <p className="opacity-90">
                Complete all modules to unlock assignments and earn your certificate
              </p>
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Select a module to start learning
          </div>
        )}
      </div>
    </div>
  );
}
