import { Router, useLocation } from './components/Router';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import AIAssistant from './components/AIAssistant';
import Home from './pages/Home';
import About from './pages/About';
import Fields from './pages/Fields';
import Courses from './pages/Courses';
import StudentDashboard from './pages/StudentDashboard';
import MentorDashboard from './pages/MentorDashboard';
import CourseLearning from './pages/CourseLearning';

function AppContent() {
  const location = useLocation();
  const { profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    if (location.startsWith('/learn/')) {
      const courseId = location.split('/learn/')[1];
      return <CourseLearning courseId={courseId} />;
    }

    switch (location) {
      case '/':
        return <Home />;
      case '/about':
        return <About />;
      case '/fields':
        return <Fields />;
      case '/courses':
        return <Courses />;
      case '/dashboard':
        if (profile?.role === 'student') {
          return <StudentDashboard />;
        } else if (profile?.role === 'mentor') {
          return <MentorDashboard />;
        }
        return <Home />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {renderPage()}
      <AIAssistant />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
}

export default App;
