import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { createOrder } from "../services/cartService";

function Checkout() {
    const navigate = useNavigate();

    // 4.GÜN - Sipariş formundaki müşteri bilgilerini tutar.
    const [form, setForm] = useState({
        adSoyad: "",
        telefon: "",
        adres: "",
        sehir: ""
    });

    // 4.GÜN - Kullanıcının seçtiği ödeme yöntemini tutar.
    const [odemeYontemi, setOdemeYontemi] = useState("");

    // 4.GÜN - Sipariş kaydedilirken butona tekrar basılmasını engeller.
    const [kaydediliyor, setKaydediliyor] = useState(false);

    // 4.GÜN - Form alanlarında yapılan değişiklikleri state içerisine kaydeder.
    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value
        }));
    };

    // 4.GÜN - Formu kontrol eder ve siparişi Firebase'e kaydeder.
    const handleOrderComplete = async (event) => {
        event.preventDefault();

        if (
            !form.adSoyad.trim() ||
            !form.telefon.trim() ||
            !form.adres.trim() ||
            !form.sehir.trim()
        ) {
            alert("Lütfen bütün adres bilgilerini doldurun.");

            return;
        }

        if (!odemeYontemi) {
            alert("Lütfen bir ödeme yöntemi seçin.");

            return;
        }

        try {
            setKaydediliyor(true);

            await createOrder({
                adSoyad: form.adSoyad.trim(),
                telefon: form.telefon.trim(),
                adres: form.adres.trim(),
                sehir: form.sehir.trim(),
                odemeYontemi
            });

            alert("Siparişiniz başarıyla oluşturuldu ✅");

            // 4.GÜN - Sipariş tamamlandıktan sonra Siparişlerim sayfasına gider.
            navigate("/orders");
        } catch (error) {
            console.error(
                "Sipariş oluşturma hatası:",
                error
            );

            alert(
                error.message ||
                "Sipariş oluşturulurken bir hata oluştu."
            );
        } finally {
            setKaydediliyor(false);
        }
    };

    return (
        <div
            style={{
                padding: "40px",
                maxWidth: "600px",
                margin: "auto"
            }}
        >
            <button
                type="button"
                onClick={() => navigate(-1)}
                style={{
                    marginBottom: "20px",
                    padding: "8px 16px",
                    background: "#ccc",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                }}
            >
                ← Geri Dön
            </button>

            <h2>
                🛒 Sipariş Bilgileri
            </h2>

            {/* 4.GÜN - Form gönderildiğinde sipariş Firebase'e kaydedilir. */}
            <form onSubmit={handleOrderComplete}>
                <input
                    type="text"
                    name="adSoyad"
                    placeholder="Ad Soyad"
                    value={form.adSoyad}
                    onChange={handleInputChange}
                    style={inputStyle}
                />

                <input
                    type="tel"
                    name="telefon"
                    placeholder="Telefon"
                    value={form.telefon}
                    onChange={handleInputChange}
                    style={inputStyle}
                />

                <textarea
                    name="adres"
                    placeholder="Adres"
                    value={form.adres}
                    onChange={handleInputChange}
                    style={{
                        ...inputStyle,
                        minHeight: "90px",
                        resize: "vertical"
                    }}
                />

                <input
                    type="text"
                    name="sehir"
                    placeholder="Şehir"
                    value={form.sehir}
                    onChange={handleInputChange}
                    style={inputStyle}
                />

                <h3>
                    Ödeme Seçeneği
                </h3>

                <label>
                    <input
                        type="radio"
                        name="odeme"
                        value="Kredi Kartı"
                        checked={odemeYontemi === "Kredi Kartı"}
                        onChange={(event) =>
                            setOdemeYontemi(event.target.value)
                        }
                    />

                    {" "}💳 Kredi Kartı
                </label>

                <br />

                <label>
                    <input
                        type="radio"
                        name="odeme"
                        value="Kapıda Ödeme"
                        checked={odemeYontemi === "Kapıda Ödeme"}
                        onChange={(event) =>
                            setOdemeYontemi(event.target.value)
                        }
                    />

                    {" "}🚚 Kapıda Ödeme
                </label>

                <br />

                <label>
                    <input
                        type="radio"
                        name="odeme"
                        value="Havale / EFT"
                        checked={odemeYontemi === "Havale / EFT"}
                        onChange={(event) =>
                            setOdemeYontemi(event.target.value)
                        }
                    />

                    {" "}🏦 Havale / EFT
                </label>

                <br />
                <br />

                {/* 4.GÜN - Siparişi kaydeder ve sepeti temizler. */}
                <button
                    type="submit"
                    disabled={kaydediliyor}
                    style={{
                        background: kaydediliyor
                            ? "#777"
                            : "#000",
                        color: "#fff",
                        padding: "12px 30px",
                        border: "none",
                        borderRadius: "10px",
                        cursor: kaydediliyor
                            ? "not-allowed"
                            : "pointer"
                    }}
                >
                    {kaydediliyor
                        ? "Sipariş Kaydediliyor..."
                        : "Siparişi Tamamla"}
                </button>
            </form>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "10px",
    border: "1px solid #ddd"
};

export default Checkout;