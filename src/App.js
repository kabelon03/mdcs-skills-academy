import { useState, useEffect } from "react";
import "@/App.css";
import axios from "axios";
import { Menu, X, Phone, Mail, MapPin, ChevronRight, Shield, Award, Users, Clock, CheckCircle, ArrowRight } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Logo URL
const LOGO_URL = "/image/mdcs.png";

// Brand Colors
const COLORS = {
  primary: '#5EBFB5',      // Teal
  primaryHover: '#4AA89F',
  accentPink: '#E091B5',
  accentBlue: '#5A9BC9',
  accentYellow: '#F0D861',
  secondary: '#1F2937',
};

// Navigation Component
const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Courses', href: '#courses' },
    { name: 'About', href: '#about' },
    { name: 'Accreditation', href: '#accreditation' },
    { name: 'Contact', href: '#contact' },
  ];

  return (
    <nav 
      data-testid="main-navigation"
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white/90 backdrop-blur-md'
      } border-b border-slate-100`}
    >
      <div className="container-main">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <a href="#home" data-testid="logo-link" className="flex items-center gap-3">
            <img 
              src={LOGO_URL} 
              alt="MDCS Skills Academy" 
              className="h-14 w-auto"
            />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                data-testid={`nav-${link.name.toLowerCase()}`}
                className="text-sm font-medium text-slate-700 hover:text-[#5EBFB5] uppercase tracking-wider transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden lg:block">
            <a 
              href="#contact" 
              data-testid="nav-enroll-btn"
              className="btn-primary inline-block"
            >
              Enroll Now
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 text-slate-700 hover:text-[#5EBFB5]"
            aria-label="Toggle menu"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div 
          data-testid="mobile-menu"
          className={`lg:hidden overflow-hidden transition-all duration-300 ${
            isOpen ? 'max-h-96 pb-6' : 'max-h-0'
          }`}
        >
          <div className="flex flex-col gap-4 pt-4 border-t border-slate-100">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-base font-medium text-slate-700 hover:text-[#5EBFB5] uppercase tracking-wider transition-colors py-2"
              >
                {link.name}
              </a>
            ))}
            <a 
              href="#contact" 
              onClick={() => setIsOpen(false)}
              className="btn-primary text-center mt-2"
            >
              Enroll Now
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Hero Section
const Hero = () => {
  return (
    <section 
      id="home" 
      data-testid="hero-section"
      className="relative min-h-screen flex items-center pt-20"
    >
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1561536441-01351ded5ffd?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTN8MHwxfHNlYXJjaHwzfHx3ZWxkaW5nJTIwc2FmZXR5JTIwdHJhaW5pbmclMjBpbmR1c3RyaWFsfGVufDB8fHx8MTc3MTc3MTIzNHww&ixlib=rb-4.1.0&q=85')`
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1F2937]/95 via-[#1F2937]/80 to-[#1F2937]/60" />
      
      <div className="container-main relative z-10">
        <div className="max-w-3xl">
          <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-6 animate-fade-in">
            Accredited Training Provider
          </span>
          <h1 
            data-testid="hero-headline"
            className="font-oswald text-5xl md:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-none text-white mb-6"
            style={{ animationDelay: '0.1s' }}
          >
            Real Skills.<br />
            <span className="text-[#5EBFB5]">Real Future.</span>
          </h1>
          <p 
            className="text-lg md:text-xl text-slate-300 leading-relaxed mb-10 max-w-xl"
            style={{ animationDelay: '0.2s' }}
          >
            Empowering South Africa's workforce through accredited technical and vocational training. 
            Build your career with industry-recognized certifications.
          </p>
          <div className="flex flex-col sm:flex-row gap-4" style={{ animationDelay: '0.3s' }}>
            <a 
              href="#courses" 
              data-testid="hero-view-courses-btn"
              className="btn-primary flex items-center justify-center gap-2"
            >
              View Courses <ChevronRight size={18} />
            </a>
            <a 
              href="#accreditation" 
              data-testid="hero-accreditation-btn"
              className="btn-secondary flex items-center justify-center gap-2 border-white text-white hover:bg-white hover:text-slate-900"
            >
              Our Accreditation
            </a>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/60">
        <span className="text-xs uppercase tracking-widest">Scroll</span>
        <div className="w-px h-12 bg-white/30 relative overflow-hidden">
          <div className="absolute w-full h-4 bg-[#5EBFB5] animate-scroll-indicator" />
        </div>
      </div>
    </section>
  );
};

// Stats Section
const Stats = () => {
  const stats = [
    { value: '15+', label: 'Years Experience', icon: Clock, color: '#5EBFB5' },
    { value: '5000+', label: 'Students Trained', icon: Users, color: '#E091B5' },
    { value: '50+', label: 'Courses Available', icon: Award, color: '#5A9BC9' },
    { value: '98%', label: 'Pass Rate', icon: CheckCircle, color: '#F0D861' },
  ];

  return (
    <section data-testid="stats-section" className="bg-[#1F2937] py-12 md:py-16">
      <div className="container-main">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {stats.map((stat, index) => (
            <div 
              key={index}
              data-testid={`stat-${index}`}
              className="text-center"
            >
              <stat.icon className="w-8 h-8 mx-auto mb-3" style={{ color: stat.color }} />
              <span className="block font-oswald text-3xl md:text-4xl font-bold text-white mb-1">
                {stat.value}
              </span>
              <span className="text-sm text-slate-400 uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Courses Section
const Courses = () => {
  const courses = [
    {
      title: 'Welding & Fabrication',
      description: 'Master MIG, TIG, and arc welding techniques with hands-on training and SAIW certification.',
      image: 'https://images.pexels.com/photos/6036670/pexels-photo-6036670.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
      duration: '6-12 Months',
      category: 'Technical',
      color: '#5EBFB5'
    },
    {
      title: 'Electrical Installation',
      description: 'Comprehensive electrical training covering industrial and domestic installations.',
      image: 'https://images.unsplash.com/photo-1615774925655-a0e97fc85c14?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2OTF8MHwxfHNlYXJjaHwxfHxlbGVjdHJpY2FsJTIwdGVjaG5pY2lhbiUyMHRyYWluaW5nJTIwaGFuZHN8ZW58MHx8fHwxNzcxNzcxMjM1fDA&ixlib=rb-4.1.0&q=85',
      duration: '12 Months',
      category: 'Technical',
      color: '#5A9BC9'
    },
    {
      title: 'First Aid & Safety',
      description: 'Accredited first aid courses including Level 1, 2, and 3 certifications.',
      image: 'https://images.unsplash.com/photo-1622115585848-1d5b6e8af4e4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxOTF8MHwxfHNlYXJjaHwxfHxmaXJzdCUyMGFpZCUyMHRyYWluaW5nJTIwY291cnNlfGVufDB8fHx8MTc3MTc3MTIzNnww&ixlib=rb-4.1.0&q=85',
      duration: '1-5 Days',
      category: 'Safety',
      color: '#E091B5'
    },
    {
      title: 'Construction Safety',
      description: 'COIDA-compliant training covering working at heights, scaffold erection, and site safety.',
      image: 'https://images.pexels.com/photos/5298215/pexels-photo-5298215.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
      duration: '2-4 Weeks',
      category: 'Safety',
      color: '#F0D861'
    },
    {
      title: 'Business Administration',
      description: 'Develop essential office and administrative skills for the modern workplace.',
      image: 'https://images.unsplash.com/photo-1765648684671-db09402b2d48?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NDh8MHwxfHNlYXJjaHwxfHxibGFjayUyMHdvbWFuJTIwdHlwaW5nJTIwb24lMjBsYXB0b3AlMjBtb2Rlcm4lMjBvZmZpY2UlMjBoYXBweXxlbnwwfHx8fDE3NzE3NzExODh8MA&ixlib=rb-4.1.0&q=85',
      duration: '3-6 Months',
      category: 'Business',
      color: '#5A9BC9'
    },
    {
      title: 'Forklift Operation',
      description: 'Get certified in forklift operation with practical training and licensing support.',
      image: 'https://images.pexels.com/photos/12965141/pexels-photo-12965141.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
      duration: '1 Week',
      category: 'Technical',
      color: '#5EBFB5'
    },
  ];

  return (
    <section id="courses" data-testid="courses-section" className="section-padding bg-slate-50">
      <div className="container-main">
        <div className="text-center mb-16">
          <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-4">
            Our Courses
          </span>
          <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-slate-900 mb-6">
            Build Your Career Path
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Choose from our range of accredited courses designed to equip you with industry-relevant skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course, index) => (
            <div 
              key={index}
              data-testid={`course-card-${index}`}
              className="group relative bg-white border border-slate-200 hover:border-[#5EBFB5] transition-all duration-300 flex flex-col rounded-sm overflow-hidden"
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={course.image} 
                  alt={course.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4">
                  <span 
                    className="text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-sm"
                    style={{ backgroundColor: course.color }}
                  >
                    {course.category}
                  </span>
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="font-oswald text-xl font-semibold uppercase tracking-wide text-slate-900 mb-3">
                  {course.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4 flex-grow">
                  {course.description}
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-sm text-slate-500 flex items-center gap-2">
                    <Clock size={16} /> {course.duration}
                  </span>
                  <a 
                    href="#contact"
                    className="text-[#5EBFB5] font-semibold text-sm uppercase tracking-wide flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    Enquire <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <a href="#contact" data-testid="view-all-courses-btn" className="btn-secondary inline-flex items-center gap-2">
            View Full Catalog <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

// About/Why Choose Us Section
const About = () => {
  const features = [
    {
      icon: Shield,
      title: 'SETA Accredited',
      description: 'All our courses are fully accredited by relevant SETAs, ensuring nationally recognized qualifications.',
      color: '#5EBFB5'
    },
    {
      icon: Users,
      title: 'Expert Instructors',
      description: 'Learn from industry professionals with years of practical experience in their respective fields.',
      color: '#E091B5'
    },
    {
      icon: Award,
      title: 'Quality Assurance',
      description: 'We maintain the highest standards through regular audits and continuous improvement processes.',
      color: '#5A9BC9'
    },
    {
      icon: Clock,
      title: 'Flexible Learning',
      description: 'Choose from full-time, part-time, or weekend classes to fit your schedule and commitments.',
      color: '#F0D861'
    },
  ];

  return (
    <section id="about" data-testid="about-section" className="section-padding bg-white">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Image Side */}
          <div className="lg:col-span-5 relative">
            <div className="relative">
              <img 
                src="https://images.pexels.com/photos/5298215/pexels-photo-5298215.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Training session"
                className="w-full rounded-sm"
              />
              <div className="absolute -bottom-6 -right-6 bg-[#5EBFB5] p-6 rounded-sm hidden md:block">
                <span className="block font-oswald text-4xl font-bold text-white">15+</span>
                <span className="text-white/80 text-sm uppercase tracking-wider">Years Excellence</span>
              </div>
            </div>
          </div>

          {/* Content Side */}
          <div className="lg:col-span-7">
            <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-4">
              Why Choose Us
            </span>
            <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-slate-900 mb-6">
              Empowering Careers Through Quality Training
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-10">
              MDCS Skills Academy is committed to developing South Africa's workforce through comprehensive, 
              accredited training programs. We bridge the gap between education and employment, 
              providing practical skills that meet industry demands.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div 
                  key={index}
                  data-testid={`feature-${index}`}
                  className="bg-slate-50 p-6 rounded-sm border-l-4"
                  style={{ borderLeftColor: feature.color }}
                >
                  <feature.icon className="w-8 h-8 mb-3" style={{ color: feature.color }} />
                  <h3 className="font-oswald text-lg font-semibold uppercase tracking-wide text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Accreditation Section
const Accreditation = () => {
  const accreditations = [
    { name: 'SERVICES SETA', abbrev: 'SS' },
    { name: 'MERSETA', abbrev: 'MER' },
    { name: 'CETA', abbrev: 'CETA' },
    { name: 'HWSETA', abbrev: 'HW' },
    { name: 'QCTO', abbrev: 'QC' },
  ];

  return (
    <section id="accreditation" data-testid="accreditation-section" className="section-padding bg-[#1F2937]">
      <div className="container-main">
        <div className="text-center mb-16">
          <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-4">
            Our Accreditation
          </span>
          <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-white mb-6">
            Nationally Recognized
          </h2>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Our accreditations ensure that your qualifications are recognized by employers across South Africa.
          </p>
        </div>

        <div className="flex flex-wrap gap-8 justify-center items-center">
          {accreditations.map((acc, index) => (
            <div 
              key={index}
              data-testid={`accreditation-${index}`}
              className="group bg-slate-800 border border-slate-700 hover:border-[#5EBFB5] px-8 py-6 rounded-sm transition-all duration-300 hover:bg-slate-800/50"
            >
              <div className="text-center">
                <span className="block font-oswald text-2xl font-bold text-slate-400 group-hover:text-[#5EBFB5] transition-colors mb-1">
                  {acc.abbrev}
                </span>
                <span className="text-xs text-slate-500 uppercase tracking-wider">
                  {acc.name}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-slate-400 mb-6">
            Want to know more about our accreditations and quality assurance?
          </p>
          <a href="#contact" className="btn-primary inline-flex items-center gap-2">
            Request Accreditation Details <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

// Testimonials Section
const Testimonials = () => {
  const testimonials = [
    {
      quote: "The welding course at MDCS gave me the skills and certification I needed to land my dream job. The instructors are truly dedicated to student success.",
      name: "Thabo Molefe",
      role: "Certified Welder",
      company: "Steel Works SA",
      color: '#5EBFB5'
    },
    {
      quote: "Professional training with practical hands-on experience. I completed my electrical certification and immediately found employment. Highly recommended!",
      name: "Sarah Nkosi",
      role: "Electrical Technician",
      company: "PowerGrid Solutions",
      color: '#E091B5'
    },
    {
      quote: "MDCS provided our entire team with safety training. Their flexible scheduling and professional approach made the process seamless for our company.",
      name: "David van der Berg",
      role: "Operations Manager",
      company: "BuildRight Construction",
      color: '#5A9BC9'
    },
  ];

  return (
    <section data-testid="testimonials-section" className="section-padding bg-slate-50">
      <div className="container-main">
        <div className="text-center mb-16">
          <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-4">
            Testimonials
          </span>
          <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-slate-900 mb-6">
            Success Stories
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index}
              data-testid={`testimonial-${index}`}
              className="bg-white p-8 rounded-sm border border-slate-200 hover:border-[#5EBFB5] transition-colors"
            >
              <div className="mb-4" style={{ color: testimonial.color }}>
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
                </svg>
              </div>
              <p className="text-slate-600 leading-relaxed mb-6">
                "{testimonial.quote}"
              </p>
              <div className="border-t border-slate-100 pt-4">
                <span className="block font-oswald font-semibold text-slate-900 uppercase tracking-wide">
                  {testimonial.name}
                </span>
                <span className="text-sm text-slate-500">
                  {testimonial.role}, {testimonial.company}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Contact Section
const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    course: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      await axios.post(`${API}/contact`, formData);
      setSubmitStatus('success');
      setFormData({ name: '', email: '', phone: '', course: '', message: '' });
    } catch (error) {
      console.error('Contact form error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <section id="contact" data-testid="contact-section" className="section-padding bg-white">
      <div className="container-main">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Contact Info */}
          <div>
            <span className="inline-block text-[#5EBFB5] font-manrope text-sm font-medium uppercase tracking-widest mb-4">
              Get In Touch
            </span>
            <h2 className="font-oswald text-4xl md:text-5xl font-bold uppercase tracking-tight text-slate-900 mb-6">
              Start Your Journey Today
            </h2>
            <p className="text-lg text-slate-600 leading-relaxed mb-10">
              Ready to take the next step in your career? Contact us to learn more about our courses, 
              enrollment process, and how we can help you achieve your goals.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#5EBFB5]/10 rounded-sm flex items-center justify-center flex-shrink-0">
                  <Phone className="w-5 h-5 text-[#5EBFB5]" />
                </div>
                <div>
                  <span className="block font-oswald font-semibold text-slate-900 uppercase tracking-wide mb-1">
                    Phone
                  </span>
                  <a href="tel:+27100075064" className="text-slate-600 hover:text-[#5EBFB5] transition-colors">
                    +27 10 007 5064
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#E091B5]/10 rounded-sm flex items-center justify-center flex-shrink-0">
                  <Mail className="w-5 h-5 text-[#E091B5]" />
                </div>
                <div>
                  <span className="block font-oswald font-semibold text-slate-900 uppercase tracking-wide mb-1">
                    Email
                  </span>
                  <a href="mailto:info@mdcs-skills.co.za" className="text-slate-600 hover:text-[#5EBFB5] transition-colors">
                    operations@mdcs-skills.co.za
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#5A9BC9]/10 rounded-sm flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-[#5A9BC9]" />
                </div>
                <div>
                  <span className="block font-oswald font-semibold text-slate-900 uppercase tracking-wide mb-1">
                    Location
                  </span>
                  <span className="text-slate-600">
                    Clearwater Office Park
                    building no 3
                    Strubensvalley<br />
                    Roodepoort, South Africa
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-slate-50 p-8 md:p-10 rounded-sm">
            <h3 className="font-oswald text-2xl font-semibold uppercase tracking-wide text-slate-900 mb-6">
              Enquire Now
            </h3>

            {submitStatus === 'success' && (
              <div data-testid="form-success-message" className="bg-[#5EBFB5]/10 border border-[#5EBFB5] text-[#3D8A82] px-4 py-3 rounded-sm mb-6">
                Thank you! We'll be in touch shortly.
              </div>
            )}

            {submitStatus === 'error' && (
              <div data-testid="form-error-message" className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-sm mb-6">
                Something went wrong. Please try again.
              </div>
            )}

            <form onSubmit={handleSubmit} data-testid="contact-form" className="space-y-5">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  data-testid="contact-name-input"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-sm focus:border-[#5EBFB5] focus:ring-1 focus:ring-[#5EBFB5] outline-none transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    data-testid="contact-email-input"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-slate-300 rounded-sm focus:border-[#5EBFB5] focus:ring-1 focus:ring-[#5EBFB5] outline-none transition-colors"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    data-testid="contact-phone-input"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-slate-300 rounded-sm focus:border-[#5EBFB5] focus:ring-1 focus:ring-[#5EBFB5] outline-none transition-colors"
                    placeholder="+27..."
                  />
                </div>
              </div>

              <div>
                <label htmlFor="course" className="block text-sm font-medium text-slate-700 mb-2">
                  Course Interest
                </label>
                <select
                  id="course"
                  name="course"
                  data-testid="contact-course-select"
                  value={formData.course}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-slate-300 rounded-sm focus:border-[#5EBFB5] focus:ring-1 focus:ring-[#5EBFB5] outline-none transition-colors bg-white"
                >
                  <option value="">Select a course</option>
                  <option value="welding">Welding & Fabrication</option>
                  <option value="electrical">Electrical Installation</option>
                  <option value="firstaid">First Aid & Safety</option>
                  <option value="construction">Construction Safety</option>
                  <option value="business">Business Administration</option>
                  <option value="forklift">Forklift Operation</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  data-testid="contact-message-textarea"
                  value={formData.message}
                  onChange={handleChange}
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-300 rounded-sm focus:border-[#5EBFB5] focus:ring-1 focus:ring-[#5EBFB5] outline-none transition-colors resize-none"
                  placeholder="Tell us about your training needs..."
                />
              </div>

              <button
                type="submit"
                data-testid="contact-submit-btn"
                disabled={isSubmitting}
                className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Sending...' : 'Send Enquiry'} 
                {!isSubmitting && <ArrowRight size={16} />}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

// Footer
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer data-testid="footer" className="bg-[#1F2937] pt-16 pb-8">
      <div className="container-main">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <img 
                src={LOGO_URL} 
                alt="MDCS Skills Academy" 
                className="h-16 w-auto brightness-0 invert"
              />
            </div>
            <p className="text-slate-400 leading-relaxed mb-6 max-w-md">
              Empowering South Africa's workforce through accredited technical and vocational training. 
              Building skills for a better future.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-oswald text-lg font-semibold uppercase tracking-wide text-white mb-6">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {['Home', 'Courses', 'About', 'Accreditation', 'Contact'].map((link) => (
                <li key={link}>
                  <a 
                    href={`#${link.toLowerCase()}`}
                    className="text-slate-400 hover:text-[#5EBFB5] transition-colors"
                  >
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-oswald text-lg font-semibold uppercase tracking-wide text-white mb-6">
              Contact
            </h4>
            <ul className="space-y-3 text-slate-400">
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-[#5EBFB5]" />
                +27 10 007 5064
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-[#E091B5]" />
                operations@mdcs-skills.co.za
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={16} className="text-[#5A9BC9] mt-1" />
                <span>Clearwater Office Park Building no 3 Strubensvalley<br />Roodepoort, 1735</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            © {currentYear} MDCS Skills Academy. All rights reserved.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-500 hover:text-[#5EBFB5] text-sm transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-slate-500 hover:text-[#5EBFB5] text-sm transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

// Main App
function App() {
  return (
    <div className="App font-manrope">
      <Navigation />
      <Hero />
      <Stats />
      <Courses />
      <About />
      <Accreditation />
      <Testimonials />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;
