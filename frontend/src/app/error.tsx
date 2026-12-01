"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="login-page">
    <section className="login-panel" role="alert">
      <h1>Halaman belum dapat ditampilkan</h1>
      <p>Coba muat kembali halaman ini. Jika sedang melakukan pembayaran, periksa transaksi yang tersimpan sebelum membuat pesanan baru.</p>
      <div className="btn-row">
        <button type="button" className="btn btn-primary" onClick={reset}>Muat kembali</button>
        <Link className="btn" href="/struk">Periksa transaksi</Link>
      </div>
    </section>
  </main>;
}
