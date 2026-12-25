// A simple pop-up window built with Bootstrap's modal styles.
export default function Modal({ show, title, onClose, children, footer, size }) {
  if (!show) return null;

  return (
    <>
      <div className="modal d-block" tabIndex="-1" role="dialog">
        <div
          className={`modal-dialog modal-dialog-centered modal-dialog-scrollable ${
            size ? `modal-${size}` : ""
          }`}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{title}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
            </div>
            <div className="modal-body">{children}</div>
            {footer && <div className="modal-footer">{footer}</div>}
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show"></div>
    </>
  );
}
