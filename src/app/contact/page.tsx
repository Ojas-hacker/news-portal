"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MessageForm from "@/components/MessageForm";

export default function ContactPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main className="container" style={{ padding: '4rem 1rem', minHeight: '60vh' }}>
        <MessageForm 
          type="contact" 
          title="Contact Us" 
          description="Have a question or want to get in touch? Fill out the form below and our team will get back to you shortly." 
        />
      </main>
      <Footer />
    </div>
  );
}
