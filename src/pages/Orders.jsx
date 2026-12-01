import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    cancelOrder,
    getOrders
} from "../services/cartService";

function Orders() {
    const navigate = useNavigate();

    // 4.GÜN - Firebase'den getirilen siparişleri tutar.
    const [siparisler, setSiparisler] = useState([]);

    // 4.GÜN - Siparişlerin yüklenme durumunu tutar.
    const [yukleniyor, setYukleniyor] = useState(true);

    // 4.GÜN - İptal edilmekte olan siparişin kimliğini tutar.
    const [iptalEdilenSiparisId, setIptalEdilenSiparisId] =
        useState(null);

    // 4.GÜN - Kullanıcının geçmiş siparişlerini Firebase'den getirir.
    const siparisleriGetir = async () => {
        try {
            setYukleniyor(true);

            const data = await getOrders();

            setSiparisler(data);
        } catch (error) {
            console.error(
                "Siparişleri getirme hatası:",
                error
            );

            alert("Siparişler getirilirken bir hata oluştu.");
        } finally {
            setYukleniyor(false);
        }
    };

    // 4.GÜN - Sayfa açıldığında siparişleri getirir.
    useEffect(() => {
        siparisleriGetir();
    }, []);

    // 4.GÜN - Firebase Timestamp bilgisini okunabilir tarihe dönüştürür.
    const formatDate = (timestamp) => {
        if (!timestamp?.toDate) {
            return "Tarih hazırlanıyor";
        }

        return timestamp
            .toDate()
            .toLocaleString("tr-TR");
    };

    // 4.GÜN - Kullanıcının seçtiği siparişi iptal eder.
    const handleCancelOrder = async (orderId) => {
        const confirmation = window.confirm(
            "Bu siparişi iptal etmek istediğinize emin misiniz?"
        );

        if (!confirmation) {
            return;
        }

        try {
            setIptalEdilenSiparisId(orderId);

            await cancelOrder(orderId);

            // 4.GÜN - İptal edilen siparişin durumunu sayfayı yenilemeden değiştirir.
            setSiparisler((currentOrders) =>
                currentOrders.map((order) =>
                    order.id === orderId
                        ? {
                            ...order,
                            siparisDurumu: "İptal Edildi"
                        }
                        : order
                )
            );

            alert("Sipariş iptal edildi.");
        } catch (error) {
            console.error(
                "Sipariş iptal etme hatası:",
                error
            );

            alert(
                error.message ||
                "Sipariş iptal edilirken bir hata oluştu."
            );
        } finally {
            setIptalEdilenSiparisId(null);
        }
    };

    return (
        <div style={pageStyle}>
            <button
                onClick={() => navigate("/anasayfa")}
                style={backButtonStyle}
            >
                ← Alışverişe Devam Et
            </button>

            <div style={containerStyle}>
                <h2>
                    📦 Siparişlerim
                </h2>

                {yukleniyor ? (
                    <p>Siparişler yükleniyor...</p>
                ) : siparisler.length === 0 ? (
                    <p>Henüz siparişiniz bulunmuyor.</p>
                ) : (
                    siparisler.map((siparis) => {
                        const siparisIptalEdildi =
                            siparis.siparisDurumu ===
                            "İptal Edildi";

                        const iptalEdiliyor =
                            iptalEdilenSiparisId ===
                            siparis.id;

                        return (
                            <div
                                key={siparis.id}
                                style={{
                                    ...orderStyle,
                                    opacity: siparisIptalEdildi
                                        ? 0.7
                                        : 1
                                }}
                            >
                                <div style={orderHeaderStyle}>
                                    <div>
                                        <strong>
                                            Sipariş Numarası
                                        </strong>

                                        <p style={orderNumberStyle}>
                                            {siparis.id}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>
                                            Sipariş Tarihi
                                        </strong>

                                        <p>
                                            {formatDate(
                                                siparis.olusturulmaTarihi
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>
                                            Durum
                                        </strong>

                                        <p
                                            style={{
                                                ...statusStyle,
                                                background:
                                                    siparisIptalEdildi
                                                        ? "#f8d7da"
                                                        : "#ffd6e5",
                                                color:
                                                    siparisIptalEdildi
                                                        ? "#842029"
                                                        : "#000"
                                            }}
                                        >
                                            {siparis.siparisDurumu}
                                        </p>
                                    </div>
                                </div>

                                <hr />

                                {/* 4.GÜN - Siparişin içinde bulunan ürünleri listeler. */}
                                {siparis.urunler?.map((urun) => (
                                    <div
                                        key={urun.id}
                                        style={productStyle}
                                    >
                                        <img
                                            src={urun.resim}
                                            alt={urun.isim}
                                            style={imageStyle}
                                        />

                                        <div style={{ flex: 1 }}>
                                            <h3>
                                                {urun.isim}
                                            </h3>

                                            <p>
                                                Beden:{" "}
                                                {urun.beden || "-"}
                                            </p>

                                            <p>
                                                Renk:{" "}
                                                {urun.renk || "-"}
                                            </p>

                                            <p>
                                                Adet: {urun.adet}
                                            </p>
                                        </div>

                                        <strong>
                                            {(
                                                Number(urun.fiyat) *
                                                Number(urun.adet)
                                            ).toLocaleString(
                                                "tr-TR"
                                            )}{" "}
                                            TL
                                        </strong>
                                    </div>
                                ))}

                                <hr />

                                <div style={summaryStyle}>
                                    <div>
                                        <p>
                                            <strong>Adres:</strong>{" "}
                                            {siparis.adres},{" "}
                                            {siparis.sehir}
                                        </p>

                                        <p>
                                            <strong>Ödeme:</strong>{" "}
                                            {siparis.odemeYontemi}
                                        </p>
                                    </div>

                                    <h3>
                                        Toplam:{" "}
                                        {Number(
                                            siparis.toplamTutar
                                        ).toLocaleString("tr-TR")}{" "}
                                        TL
                                    </h3>
                                </div>

                                {/* 4.GÜN - Yalnızca aktif siparişlerde iptal butonunu gösterir. */}
                                {!siparisIptalEdildi && (
                                    <button
                                        onClick={() =>
                                            handleCancelOrder(
                                                siparis.id
                                            )
                                        }
                                        disabled={iptalEdiliyor}
                                        style={{
                                            ...cancelButtonStyle,
                                            cursor: iptalEdiliyor
                                                ? "not-allowed"
                                                : "pointer",
                                            opacity: iptalEdiliyor
                                                ? 0.6
                                                : 1
                                        }}
                                    >
                                        {iptalEdiliyor
                                            ? "İptal Ediliyor..."
                                            : "❌ Siparişi İptal Et"}
                                    </button>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#f5f5f5",
    padding: "30px"
};

const containerStyle = {
    maxWidth: "1000px",
    margin: "auto",
    background: "#fff",
    padding: "25px",
    borderRadius: "15px"
};

const backButtonStyle = {
    padding: "10px 18px",
    marginBottom: "20px",
    border: "none",
    borderRadius: "8px",
    background: "#111",
    color: "#fff",
    cursor: "pointer"
};

const orderStyle = {
    border: "1px solid #ddd",
    borderRadius: "15px",
    padding: "20px",
    marginBottom: "25px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.06)"
};

const orderHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap"
};

const orderNumberStyle = {
    maxWidth: "220px",
    wordBreak: "break-all"
};

const statusStyle = {
    padding: "7px 12px",
    borderRadius: "15px",
    display: "inline-block"
};

const productStyle = {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    padding: "15px 0"
};

const imageStyle = {
    width: "90px",
    height: "90px",
    objectFit: "cover",
    borderRadius: "10px"
};

const summaryStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap"
};

// 4.GÜN - Siparişi iptal et butonunun görünümünü belirler.
const cancelButtonStyle = {
    marginTop: "15px",
    padding: "10px 18px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: "8px"
};

export default Orders;