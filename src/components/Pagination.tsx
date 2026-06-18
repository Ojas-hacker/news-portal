"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./Pagination.module.css";

interface PaginationProps {
  totalPages: number;
}

export default function Pagination({ totalPages }: PaginationProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;

  if (totalPages <= 1) return null;

  const createPageURL = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        pages.push(i);
      } else if (i === currentPage - 2 || i === currentPage + 2) {
        pages.push("...");
      }
    }
    // Remove duplicate ellipsis
    return pages.filter((page, index, array) => {
      return page !== "..." || array[index - 1] !== "...";
    });
  };

  return (
    <div className={styles.pagination}>
      <Link 
        href={createPageURL(currentPage - 1)} 
        className={`${styles.pageLink} ${currentPage <= 1 ? styles.disabled : ''}`}
        aria-disabled={currentPage <= 1}
      >
        <ChevronLeft size={20} />
      </Link>

      {getPageNumbers().map((page, index) => {
        if (page === "...") {
          return <span key={`ellipsis-${index}`} className={styles.ellipsis}>...</span>;
        }

        return (
          <Link
            key={`page-${page}`}
            href={createPageURL(page)}
            className={`${styles.pageLink} ${currentPage === page ? styles.active : ''}`}
          >
            {page}
          </Link>
        );
      })}

      <Link 
        href={createPageURL(currentPage + 1)} 
        className={`${styles.pageLink} ${currentPage >= totalPages ? styles.disabled : ''}`}
        aria-disabled={currentPage >= totalPages}
      >
        <ChevronRight size={20} />
      </Link>
    </div>
  );
}
