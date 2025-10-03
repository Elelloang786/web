import React from "react";
import { Link } from "react-router-dom";
import Footer from "./Footer";
import "./styles/LandingPage.css";

const LandingPage = () => {
  return (
    <div className="landing-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Welcome to <span className="brand">Limkokwing Platform</span>
          </h1>
          <p className="hero-subtitle">
            A modern platform for students and educators to manage academic activities efficiently.
          </p>
          <div className="cta-buttons">
            <Link to="/login" className="cta-button primary">
              Sign In
            </Link>
            <Link to="/signup" className="cta-button secondary">
              Create Account
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="container">
          <h2 className="section-title">Key Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Course Management</h3>
              <p>Organize and track your courses and materials in one place.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Progress Tracking</h3>
              <p>Monitor your academic progress with real-time analytics.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Collaboration</h3>
              <p>Connect with educators and peers for better learning.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Role-based Sections */}
      <div className="roles-section">
        <div className="container">
          <h2 className="section-title">For Everyone</h2>
          <div className="roles-grid">
            <div className="role-card">
              <div className="role-icon">👨‍🎓</div>
              <h3>Students</h3>
              <p>Track progress, access materials, and submit reports.</p>
            </div>
            <div className="role-card">
              <div className="role-icon">👨‍🏫</div>
              <h3>Educators</h3>
              <p>Manage classes, review reports, and provide feedback.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Get Started Today</h2>
            <p>Join our educational community and enhance your learning experience.</p>
            <div className="cta-buttons">
              <Link to="/signup" className="cta-button primary">
                Sign Up Free
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Component */}
      <Footer />
    </div>
  );
};

export default LandingPage;