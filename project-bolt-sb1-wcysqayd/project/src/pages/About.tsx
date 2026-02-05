import { Target, Heart, Lightbulb, Users } from 'lucide-react';

export default function About() {
  const values = [
    {
      icon: Target,
      title: 'Our Mission',
      description: 'To democratize education by providing accessible, high-quality learning experiences powered by cutting-edge AI technology.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: Heart,
      title: 'Student-Centric',
      description: 'We put learners first, designing every feature with their success and growth in mind.',
      color: 'from-teal-500 to-cyan-500',
    },
    {
      icon: Lightbulb,
      title: 'Innovation',
      description: 'We leverage AI and modern technology to create personalized, adaptive learning experiences.',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'We foster a supportive learning community where students and mentors grow together.',
      color: 'from-blue-500 to-indigo-400',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-teal-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16 animate-slideDown">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            About <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">LearnX</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            LearnX is a next-generation online learning platform that combines expert instruction
            with AI-powered personalization to help you achieve your learning goals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-20">
          {values.map((value, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slideUp"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${value.color} flex items-center justify-center mb-6`}>
                <value.icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">{value.title}</h3>
              <p className="text-gray-600 leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-12 mb-20">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Our Story</h2>
          <div className="prose prose-lg max-w-none text-gray-600">
            <p className="mb-4">
              LearnX was founded with a simple belief: everyone deserves access to world-class education.
              We saw how traditional online learning platforms often left students feeling lost and unmotivated,
              struggling to keep up with rigid course structures.
            </p>
            <p className="mb-4">
              That's why we built LearnX differently. By integrating advanced AI technology with proven
              pedagogical methods, we've created a platform that adapts to each learner's unique pace,
              style, and goals. Our AI assistant, Shree, provides 24/7 support, answering questions,
              offering explanations, and keeping students engaged throughout their learning journey.
            </p>
            <p>
              Today, LearnX serves thousands of students across the globe, helping them master new skills,
              advance their careers, and pursue their passions. We're proud to be part of their success stories
              and remain committed to making quality education accessible to all.
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Join Our Learning Community</h2>
          <p className="text-xl mb-8 opacity-90">
            Over 50,000 students are already learning on LearnX
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold mb-2">150+</div>
              <div className="opacity-90">Courses Available</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">50k+</div>
              <div className="opacity-90">Active Students</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">95%</div>
              <div className="opacity-90">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
