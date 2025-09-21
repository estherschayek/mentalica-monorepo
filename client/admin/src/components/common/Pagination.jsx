import React from 'react';

const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  itemsPerPage, 
  totalItems,
  showInfo = true 
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="pagination">
      {showInfo && (
        <div className="pagination__info">
          מציג {startItem}-{endItem} מתוך {totalItems} פריטים
        </div>
      )}
      
      <div className="pagination__controls">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="pagination__button pagination__button--prev"
          aria-label="עמוד קודם"
        >
          « קודם
        </button>

        {Array.from({ length: totalPages }, (_, index) => index + 1).map(page => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`pagination__button ${
              currentPage === page ? 'pagination__button--active' : ''
            }`}
            aria-label={`עמוד ${page}`}
            aria-current={currentPage === page ? 'page' : undefined}
          >
            {page}
          </button>
        ))}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="pagination__button pagination__button--next"
          aria-label="עמוד הבא"
        >
          הבא »
        </button>
      </div>
    </div>
  );
};

export default Pagination;