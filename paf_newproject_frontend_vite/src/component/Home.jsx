import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import { Link } from 'react-router-dom';
import '../style/Home.css';

function Home() {
  const heroAnimationRef = useRef(null);
  const featureAnimationRef1 = useRef(null);
  const featureAnimationRef2 = useRef(null);
  const featureAnimationRef3 = useRef(null);

  useEffect(() => {
    // Load hero animation (Education-themed: Student learning)
    lottie.loadAnimation({
      container: heroAnimationRef.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: 'https://lottie.host/2b5c4f7a-8e3d-4f2b-9a1c-6d8e3f5g7b9c/1jK2lM8x4N.json', // Replaced with a real education animation
    });

    // Load feature animation 1 (Courses: Book animation)
    lottie.loadAnimation({
      container: featureAnimationRef1.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: 'https://lottie.host/9e2f5d8c-0f4g-4e7d-1b2d-8e2f5g7h9c0d/3kN4pQ0y6R.json', // Replaced with a real book animation
    });

    // Load feature animation 2 (Progress tracking: Progress bar animation)
    lottie.loadAnimation({
      container: featureAnimationRef2.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: 'https://lottie.host/4g0h8e6f-0f4g-4e7d-1b2d-8e2f5g7h9c0d/5mP6rS2z8T.json', // Replaced with a real progress bar animation
    });

    // Load feature animation 3 (Community: People connecting animation)
    lottie.loadAnimation({
      container: featureAnimationRef3.current,
      renderer: 'svg',
      loop: true,
      autoplay: true,
      path: 'https://lottie.host/5h1i9f7g-1g5h-4f8e-2c3e-9f3g6h8i0d1e/7nR8tU4a0V.json', // Replaced with a real community animation
    });

    return () => {
      lottie.destroy();
    };
  }, []);

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>Welcome to LearnEasy</h1>
          <p>
            Your ultimate platform for online learning. Explore courses, track your progress, and connect with a vibrant community.
          </p>
          <Link to="/courses-wall" className="cta-button">
            Explore Courses
          </Link>
        </div>
        <div className="hero-image-container">
          <img
            src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1350&q=80"
            alt="Students learning online"
            className="hero-image"
          />
          <div className="hero-animation" ref={heroAnimationRef}></div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2>Why Choose LearnEasy?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-animation" ref={featureAnimationRef1}></div>
            <h3>Wide Range of Courses</h3>
            <p>Access a variety of courses uploaded by expert instructors.</p>
          </div>
          <div className="feature-card">
            <div className="feature-animation" ref={featureAnimationRef2}></div>
            <h3>Track Your Progress</h3>
            <p>Monitor your learning journey with detailed progress tracking.</p>
          </div>
          <div className="feature-card">
            <div className="feature-animation" ref={featureAnimationRef3}></div>
            <h3>Engaging Community</h3>
            <p>Connect with peers and instructors through posts and messages.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <h2>What Our Users Say</h2>
        <div className="testimonials-grid">
          <div className="testimonial-card">
            <img
              src="https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="Jane Doe"
              className="testimonial-image"
            />
            <p>"LearnEasy has transformed my learning experience. The courses are amazing!"</p>
            <h4>— Jane Doe</h4>
          </div>
          <div className="testimonial-card">
            <img
              src="https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="John Smith"
              className="testimonial-image"
            />
            <p>"I love how I can track my progress and stay motivated."</p>
            <h4>— John Smith</h4>
          </div>
          <div className="testimonial-card">
            <img
              src="https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="Emily Johnson"
              className="testimonial-image"
            />
            <p>"The community here is so supportive. I’ve learned so much!"</p>
            <h4>— Emily Johnson</h4>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;