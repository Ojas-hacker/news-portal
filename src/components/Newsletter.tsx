"use client";

import React from "react";
import { Mail } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./Newsletter.module.css";

export default function Newsletter() {
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate successful subscription
    const email = (e.target as HTMLFormElement).email.value;
    alert(`Successfully subscribed: ${email}`);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <section className={styles.newsletterContainer}>
      <div className={styles.content}>
        <div className={styles.icon}>
          <Mail size={48} />
        </div>
        <h2 className={styles.title}>{t.newsletter.title}</h2>
        <p className={styles.desc}>{t.newsletter.desc}</p>
        
        <form className={styles.form} onSubmit={handleSubmit}>
          <input 
            type="email" 
            name="email"
            placeholder={t.newsletter.placeholder} 
            className={styles.input} 
            required 
          />
          <button type="submit" className={styles.button}>
            {t.newsletter.button}
          </button>
        </form>
      </div>
    </section>
  );
}
