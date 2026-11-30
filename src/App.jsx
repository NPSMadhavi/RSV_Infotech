import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import Nav from "./components/Nav";
import Footer from "./components/Footer";
import ScrollManager from "./components/ScrollManager";
import { ConsultProvider } from "./components/ConsultModal";
import RsvAssistant from "./components/RsvAssistant";
import Home from "./pages/Home";
import ServicesPage from "./pages/ServicesPage";
import ServiceDetailPage from "./pages/ServiceDetailPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import { loadRecaptchaScript } from "./lib/recaptcha";

export default function App() {
  // start the CSS load-in fades on the first frame
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      document.body.classList.add("ready"),
    );
    return () => cancelAnimationFrame(id);
  }, []);

  // Initialize Google reCAPTCHA v3 once on app mount for persistent, compliant badge visibility
  useEffect(() => {
    loadRecaptchaScript().catch((err) => {
      console.warn("[reCAPTCHA] Early initialization notice:", err?.message || err);
    });
  }, []);

  return (
    <ConsultProvider>
      <ScrollManager />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
      <RsvAssistant />
    </ConsultProvider>
  );
}
