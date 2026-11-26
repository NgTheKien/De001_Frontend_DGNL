// Hộp xác nhận tự làm (Mục 4.2.5), không dùng window.confirm.
export default function ConfirmDialog({ message, onYes, onNo, busy }) {
  return (
    <div className="dialog-backdrop">
      <div data-testid="confirm-dialog" className="dialog" role="dialog" aria-modal="true">
        <p>{message}</p>
        <div className="form-actions">
          <button type="button" data-testid="confirm-no" onClick={onNo} disabled={busy}>
            Huỷ
          </button>
          <button
            type="button"
            data-testid="confirm-yes"
            className="danger"
            onClick={onYes}
            disabled={busy}
          >
            {busy ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  );
}
