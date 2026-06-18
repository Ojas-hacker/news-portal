"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MessageForm from "@/components/MessageForm";

export default function FeedbackPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Header />
      <main className="container" style={{ padding: '4rem 1rem', minHeight: '60vh' }}>
        <MessageForm 
          type="feedback" 
          title="Send Feedback" 
          description="We're always looking to improve. Let us know how we're doing or share your suggestions for new features and content." 
        />
      </main>
      <Footer />
    </div>
  );
}
