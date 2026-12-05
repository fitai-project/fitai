import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
// 1. Correct CSS Module import
import styles from "./Pagination.module.css";

const Pagination = ({ currentPage = 1, totalPages = 16, onPageChange }) => {
  return (
    // 2. Strict camelCase class names
    <nav className={styles.pagination} aria-label="Pagination Navigation">
      {/* Previous Page Button */}
      <button
        className={styles.paginationBtn}
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Go to previous page"
      >
        <ChevronLeft size={20} />
      </button>

      {/* Page Info */}
      <span className={styles.paginationInfo}>
        {currentPage} / {totalPages}
      </span>

      {/* Next Page Button */}
      <button
        className={styles.paginationBtn}
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Go to next page"
      >
        <ChevronRight size={20} />
      </button>
    </nav>
  );
};

export default Pagination;
