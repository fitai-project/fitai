import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
// 1. Correct CSS Module import
import styles from "./PageHeader.module.css";

const PageHeader = ({ breadcrumbs = [], title }) => {
  return (
    // 2. Strict camelCase class names
    <header className={styles.pageHeader}>
      {/* Breadcrumb Navigation */}
      <nav className={styles.pageHeaderBreadcrumbs} aria-label="Breadcrumb">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <div key={index} className={styles.pageHeaderCrumbWrapper}>
              {isLast ? (
                // The current page is not a link, and has active styling (white)
                <span
                  className={`${styles.pageHeaderCrumb} ${styles.pageHeaderCrumbActive}`}
                >
                  {crumb.label}
                </span>
              ) : (
                // Previous pages are clickable links (gray)
                <>
                  <Link
                    to={crumb.link}
                    className={`${styles.pageHeaderCrumb} ${styles.pageHeaderCrumbLink}`}
                  >
                    {crumb.label}
                  </Link>
                  <ChevronRight
                    size={16}
                    className={styles.pageHeaderSeparator}
                  />
                </>
              )}
            </div>
          );
        })}
      </nav>

      {/* Dynamic Page Title */}
      {title && <h1 className={styles.pageHeaderTitle}>{title}</h1>}
    </header>
  );
};

export default PageHeader;
