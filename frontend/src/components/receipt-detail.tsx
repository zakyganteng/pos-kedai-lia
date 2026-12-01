'use client';

import { useState } from 'react';
import Link from 'next/link';
import { rupiah } from '@/lib/format';
import { canManage } from '@/lib/nav';
import { useSession } from '@/hooks/use-session';
import { useSale } from '@/hooks/use-sale';
import { forgetPendingSale } from '@/hooks/use-checkout';
import { QrisPanel } from './qris-panel';
import { Receipt, isPrintable } from './receipt';
import { VoidSaleDialog } from './void-sale-dialog';
import { ErrorBlock, LoadingBlock, Notice, PermissionBlock } from './states';

export function ReceiptDetail({ saleId }: { saleId: string }) {
  const { user, line, lines, workspace, requestLineChange, onSessionExpired } = useSession();
  const result = useSale(saleId, { onSessionExpired });
  const sale = result.sale;
  const [voidOpen, setVoidOpen] = useState(false);
  // Set only after the server confirms the void, so the message describes a
  // state the backend actually holds.
  const [voidConfirmed, setVoidConfirmed] = useState(false);

  if (result.loading) {
    return (
      <main className="pos-main" id="konten">
        <LoadingBlock label="Memuat struk…" />
      </main>
    );
  }

  if (result.notFound) {
    return (
      <main className="pos-main" id="konten">
        <Notice tone="warning" title="Struk tidak ditemukan">
          <p className="meta">
            Transaksi ini tidak ada, atau tidak terlihat oleh akun dan unit usaha yang sedang
            dipilih.
          </p>
          <div className="btn-row">
            <Link className="btn btn-secondary" href="/struk">
              Kembali ke daftar struk
            </Link>
          </div>
        </Notice>
      </main>
    );
  }

  if (result.forbidden) {
    return (
      <main className="pos-main" id="konten">
        <PermissionBlock>
          Akun ini tidak memiliki akses ke transaksi tersebut.
        </PermissionBlock>
        <div className="btn-row" style={{ marginTop: 'var(--s4)' }}>
          <Link className="btn btn-secondary" href="/struk">
            Kembali ke daftar struk
          </Link>
        </div>
      </main>
    );
  }

  if (result.error !== null || sale === null) {
    return (
      <main className="pos-main" id="konten">
        <ErrorBlock
          title="Struk belum dapat dimuat."
          message={result.error}
          onRetry={result.reload}
        />
      </main>
    );
  }

  // A sale from another business line must not be rendered against the
  // currently selected one: names and context would be wrong.
  if (sale.businessLineId !== line.id) {
    const owner = lines.find((entry) => entry.id === sale.businessLineId) ?? null;
    return (
      <main className="pos-main" id="konten">
        <Notice tone="warning" title="Struk ini milik unit usaha lain">
          <p className="meta">
            {owner === null
              ? 'Transaksi ini tercatat pada unit usaha yang tidak ditugaskan ke akun ini.'
              : `Transaksi ini tercatat pada ${owner.name}, sedangkan unit usaha yang sedang dipilih adalah ${line.name}.`}
          </p>
          <div className="btn-row">
            {owner === null ? null : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => requestLineChange(owner.id)}
              >
                Pindah ke {owner.name}
              </button>
            )}
            <Link className="btn btn-secondary" href="/struk">
              Kembali ke daftar struk
            </Link>
          </div>
        </Notice>
      </main>
    );
  }

  const payment = sale.payment;
  const pendingQris = payment?.status === 'pending' && payment.method === 'qris';
  const pendingCash = payment?.status === 'pending' && payment.method === 'cash';
  const printable = isPrintable(sale);
  const voided = sale.status === 'voided';
  // Exactly the backend's own condition for POST /sales/{id}/void.
  const canVoid =
    canManage(user.role) && sale.status === 'paid' && payment?.status === 'confirmed';

  return (
    <main className="pos-main dose-receipt-detail" id="konten">
      <div className="page-head">
        <h1 className="page-title">Struk</h1>
        <p className="meta">{line.name}</p>
      </div>

      {/* Status region first: above the receipt on narrow screens, beside it
          on wide ones. It renders nothing when no branch applies. */}
      <div className="receipt-detail-layout" data-sale-status={sale.status}>
      <div className="receipt-detail-status">
      {pendingQris && payment ? (
        <div>
          <QrisPanel
            payment={payment}
            polling={result.polling}
            statusCheckFailed={result.statusCheckFailed}
            onCheckNow={result.reload}
            saleId={sale.id}
          />
        </div>
      ) : null}

      {pendingCash ? (
        <div>
          <Notice tone="warning" title="Menunggu konfirmasi pembayaran." live="polite">
            <p className="meta">
              Server belum mencatat pembayaran tunai ini sebagai berhasil. Struk lunas hanya muncul
              setelah server mengonfirmasinya.
            </p>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={result.reload}>
                Periksa status sekarang
              </button>
            </div>
          </Notice>
        </div>
      ) : null}

      {!pendingQris && result.statusCheckFailed ? (
        <div>
          <Notice tone="warning" title="Status pembayaran belum dapat diperiksa." live="polite">
            <p className="meta">
              Keadaan yang ditampilkan adalah jawaban server yang terakhir diterima. Kegagalan
              pemeriksaan bukan berarti pembayarannya gagal.
            </p>
          </Notice>
        </div>
      ) : null}

      {printable ? (
        <div>
          <Notice tone="success" title="Pembayaran berhasil." live="polite">
            <p className="meta">
              Server mengonfirmasi pembayaran sebesar {rupiah(sale.total)}.
            </p>
          </Notice>
        </div>
      ) : null}

      {voided ? (
        <div>
          <Notice tone="error" title="Transaksi ini dibatalkan setelah pembayaran." live="polite">
            <p className="meta">
              {voidConfirmed
                ? `Server mencatat pembatalan transaksi sebesar ${rupiah(sale.total)}.`
                : `Server mencatat transaksi sebesar ${rupiah(sale.total)} sebagai dibatalkan.`}{' '}
              Nilainya tidak lagi dihitung dalam laporan penjualan, dan stok item yang dipantau
              sudah dikembalikan dengan catatan pergerakan. Struk ini tidak dapat dicetak.
            </p>
          </Notice>
        </div>
      ) : null}
      </div>

      <div className="receipt-detail-paper">
      <Receipt sale={sale} line={line} />

      <div className="btn-row receipt-actions no-print">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!printable}
          onClick={() => window.print()}
        >
          Cetak struk
        </button>
        <Link
          className="btn btn-secondary"
          href="/kasir"
          onClick={() => {
            if (payment?.status !== 'pending') forgetPendingSale(workspace, sale.id);
          }}
        >
          Kembali ke kasir
        </Link>
        <Link className="btn btn-secondary" href="/struk">
          Daftar struk
        </Link>
      </div>

      {printable ? null : (
        <p className="meta receipt-print-note no-print">
          Struk hanya dapat dicetak setelah server mengonfirmasi pembayaran dan transaksi berstatus
          lunas.
        </p>
      )}

      {/* Voiding sits apart from the routine print/return actions. */}
      {canVoid ? (
        <div className="receipt-void no-print">
          <button type="button" className="btn btn-danger" onClick={() => setVoidOpen(true)}>
            Batalkan transaksi
          </button>
        </div>
      ) : null}
      </div>
      </div>

      {canVoid ? (
        <VoidSaleDialog
          sale={sale}
          open={voidOpen}
          onClose={() => setVoidOpen(false)}
          onVoided={() => {
            setVoidOpen(false);
            setVoidConfirmed(true);
            result.reload();
          }}
          onSessionExpired={onSessionExpired}
        />
      ) : null}
    </main>
  );
}
