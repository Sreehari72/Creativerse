import { Code, Briefcase, Palette, Heart, TrendingUp } from 'lucide-react';
import { Link } from '../components/Router';

export default function Fields() {
  const fields = [
    {
      icon: Code,
      name: 'Technology & Programming',
      description: 'Master coding, software development, AI, machine learning, cloud computing, cybersecurity, and more.',
      courses: 50,
      color: 'from-emerald-500 to-teal-500',
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      icon: Briefcase,
      name: 'Business & Entrepreneurship',
      description: 'Learn business strategy, management, marketing, finance, and entrepreneurship skills.',
      courses: 30,
      color: 'from-teal-500 to-cyan-500',
      bgColor: 'bg-teal-50',
      iconColor: 'text-teal-600',
    },
    {
      icon: Palette,
      name: 'Arts & Creativity',
      description: 'Explore design, illustration, photography, music, writing, and creative expression.',
      courses: 25,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'bg-cyan-50',
      iconColor: 'text-cyan-600',
    },
    {
      icon: Heart,
      name: 'Health & Wellness',
      description: 'Focus on nutrition, fitness, mental health, meditation, and overall well-being.',
      courses: 20,
      color: 'from-blue-500 to-indigo-400',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    {
      icon: TrendingUp,
      name: 'Personal Development',
      description: 'Develop leadership, communication, productivity, and personal growth skills.',
      courses: 25,
      color: 'from-indigo-400 to-purple-400',
      bgColor: 'bg-indigo-50',
      iconColor: 'text-indigo-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16 animate-slideDown">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Explore Learning{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Fields
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Choose from diverse categories and start your learning journey in the field that interests you most.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {fields.map((field, index) => (
            <Link
              key={index}
              href="/courses"
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 group overflow-hidden animate-slideUp"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`h-2 bg-gradient-to-r ${field.color}`}></div>
              <div className="p-8">
                <div className={`${field.bgColor} w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <field.icon className={`w-8 h-8 ${field.iconColor}`} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">
                  {field.name}
                </h2>
                <p className="text-gray-600 mb-4 leading-relaxed">{field.description}</p>
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-semibold ${field.iconColor}`}>
                    {field.courses}+ courses available
                  </span>
                  <span className="text-emerald-600 font-semibold group-hover:translate-x-2 transition-transform">
                    Explore →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-16 text-center bg-white rounded-2xl p-12 shadow-lg">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Can't Find What You're Looking For?
          </h2>
          <p className="text-gray-600 mb-6">
            We're constantly adding new courses and fields. Check back regularly or reach out to suggest a topic!
          </p>
          <Link
            href="/courses"
            className="inline-block px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all"
          >
            Browse All Courses
          </Link>
        </div>
      </div>
    </div>
  );
}
