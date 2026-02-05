import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Users, Award } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AuthModal from '../components/AuthModal';
import { Link } from '../components/Router';

export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const hasShownPopup = sessionStorage.getItem('hasShownAuthPopup');

    if (!user && !hasShownPopup) {
      const timer = setTimeout(() => {
        setShowAuthModal(true);
        sessionStorage.setItem('hasShownAuthPopup', 'true');
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [user]);

  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Learning',
      description: 'Get personalized guidance from Shree, your AI learning assistant',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: TrendingUp,
      title: 'Track Your Progress',
      description: 'Monitor your learning journey with detailed analytics and insights',
      color: 'from-teal-500 to-cyan-500',
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from industry professionals and experienced mentors',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: Award,
      title: 'Earn Certificates',
      description: 'Get recognized for your achievements with verified certificates',
      color: 'from-blue-500 to-indigo-400',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-100/50 via-teal-100/30 to-transparent"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center animate-slideDown">
            <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-md mb-6">
              <Sparkles className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-gray-700">Powered by AI</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6">
              Transform Your Future with
              <span className="block bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                LearnX
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed">
              Join thousands of learners mastering new skills with our AI-powered platform.
              Learn at your own pace, get personalized guidance, and earn certificates.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/courses"
                className="px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg font-semibold hover:shadow-xl hover:scale-105 transition-all"
              >
                Explore Courses
              </Link>
              {!user && (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold border-2 border-emerald-500 hover:bg-emerald-50 hover:shadow-lg transition-all"
                >
                  Get Started Free
                </button>
              )}
            </div>
          </div>

          <div className="mt-20 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slideUp"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Learn What You Love</h2>
          <p className="text-xl text-gray-600">Choose from our diverse range of learning fields</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {[
            { title: 'Technology & Programming', count: '50+ courses', color: 'from-emerald-500 to-teal-500' },
            { title: 'Business & Entrepreneurship', count: '30+ courses', color: 'from-teal-500 to-cyan-500' },
            { title: 'Arts & Creativity', count: '25+ courses', color: 'from-cyan-500 to-blue-500' },
          ].map((field, index) => (
            <Link
              key={index}
              href="/fields"
              className="bg-white rounded-xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group"
            >
              <div className={`h-2 w-16 rounded-full bg-gradient-to-r ${field.color} mb-4`}></div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">
                {field.title}
              </h3>
              <p className="text-gray-600">{field.count}</p>
            </Link>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/fields"
            className="inline-block px-8 py-3 bg-gray-900 text-white rounded-lg font-semibold hover:bg-gray-800 hover:shadow-lg transition-all"
          >
            View All Fields
          </Link>
        </div>
      </div>

      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Start Learning?</h2>
          <p className="text-xl mb-8 opacity-90">Join thousands of students already learning on LearnX</p>
          {!user && (
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-8 py-4 bg-white text-emerald-600 rounded-lg font-semibold hover:shadow-xl hover:scale-105 transition-all"
            >
              Sign Up Today
            </button>
          )}
        </div>
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
