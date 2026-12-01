// ======================================================
// 1.GÜN
// Sepet Componenti
//
// Yapılanlar
// ✔️ Firestore'dan sepet okunuyor.
// ✔️ Adet artırılıyor.
// ✔️ Adet azaltılıyor.
// ✔️ Ürün siliniyor.
// ✔️ Toplam tutar hesaplanıyor.
// ✔️ Alışverişe devam et butonu bulunuyor.
// ======================================================

import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    getCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart
} from "../services/cartService";

function Cart() {
    const [cart, setCart] =
        useState([]);

    const navigate = useNavigate();

    // 1.GÜN - Firestore'daki kullanıcı sepetini getirir.
    const loadCart = async () => {
        const data =
            await getCart();

        setCart(data);
    };

    useEffect(() => {
        loadCart();
    }, []);

    // 1.GÜN - Sepetteki ürünlerin fiyat ve adet bilgilerine göre toplamı hesaplar.
    const toplamTutar = cart.reduce(
        (toplam, urun) =>
            toplam +
            Number(urun.fiyat) *
            Number(urun.adet),
        0
    );

    return (
        <div style={pageStyle}>
            {/* 1.GÜN - Kullanıcıyı ana sayfadaki ürünlere geri götürür. */}
            <button
                style={backButton}
                onClick={() =>
                    navigate(
                        "/anasayfa"
                    )
                }
            >
                ← Alışverişe Devam Et
            </button>

            <div style={containerStyle}>
                <h2>
                    🛒 Sepetim
                </h2>

                {cart.length === 0 ? (
                    <p>
                        Sepetiniz boş.
                    </p>
                ) : (
                    cart.map((urun) => (
                        <div
                            key={urun.id}
                            style={itemStyle}
                        >
                            <img
                                src={
                                    urun.resim
                                }
                                alt={
                                    urun.isim
                                }
                                style={
                                    imageStyle
                                }
                            />

                            <div
                                style={{
                                    flex: 1
                                }}
                            >
                                <h3>
                                    {
                                        urun.isim
                                    }
                                </h3>

                                <p>
                                    Renk:{" "}
                                    {
                                        urun.renk
                                    }
                                </p>

                                <p>
                                    Beden:{" "}
                                    {
                                        urun.beden
                                    }
                                </p>

                                <p>
                                    {Number(
                                        urun.fiyat
                                    ).toLocaleString(
                                        "tr-TR"
                                    )}{" "}
                                    TL
                                </p>
                            </div>

                            <div
                                style={
                                    quantityStyle
                                }
                            >
                                <button
                                    style={
                                        quantityButtonStyle
                                    }
                                    onClick={async () => {
                                        await decreaseQuantity(
                                            urun.id
                                        );

                                        await loadCart();
                                    }}
                                >
                                    -
                                </button>

                                <span
                                    style={{
                                        margin:
                                            "10px"
                                    }}
                                >
                                    {
                                        urun.adet
                                    }
                                </span>

                                <button
                                    style={
                                        quantityButtonStyle
                                    }
                                    onClick={async () => {
                                        await increaseQuantity(
                                            urun.id
                                        );

                                        await loadCart();
                                    }}
                                >
                                    +
                                </button>
                            </div>

                            <button
                                style={
                                    deleteButton
                                }
                                onClick={async () => {
                                    await removeFromCart(
                                        urun.id
                                    );

                                    await loadCart();
                                }}
                            >
                                Sil
                            </button>
                        </div>
                    ))
                )}

                {cart.length > 0 && (
                    <>
                        <hr />

                        <h2>
                            Toplam:{" "}
                            {toplamTutar.toLocaleString(
                                "tr-TR"
                            )}{" "}
                            TL
                        </h2>

                        <button
                            onClick={() =>
                                navigate(
                                    "/checkout"
                                )
                            }
                            style={
                                checkoutButton
                            }
                        >
                            💳 Ödemeye Geç
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

// 6.GÜN - Sepet sayfasının arka planının beyaz görünmesini sağlar.
const pageStyle = {
    padding: "30px",
    background: "#ffffff",
    minHeight: "100vh",
    boxSizing: "border-box"
};

const containerStyle = {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow:
        "0 5px 15px rgba(0,0,0,0.08)"
};

const itemStyle = {
    display: "flex",
    gap: "20px",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom:
        "1px solid #ddd",
    paddingBottom: "15px",
    flexWrap: "wrap"
};

const imageStyle = {
    width: "90px",
    height: "110px",
    objectFit: "cover",
    borderRadius: "10px"
};

const quantityStyle = {
    display: "flex",
    alignItems: "center"
};

const quantityButtonStyle = {
    width: "32px",
    height: "32px",
    border: "none",
    borderRadius: "50%",
    background: "#f8d7e3",
    color: "#5c3042",
    cursor: "pointer",
    fontSize: "18px"
};

const deleteButton = {
    background: "#d9534f",
    color: "white",
    border: "none",
    padding: "8px 15px",
    borderRadius: "8px",
    cursor: "pointer"
};

// 1.GÜN - Sepetten ana sayfaya dönmek için kullanılan butonun görünümünü belirler.
const backButton = {
    padding: "10px 18px",
    marginBottom: "20px",
    border: "none",
    borderRadius: "8px",
    background: "#111",
    color: "white",
    cursor: "pointer"
};

const checkoutButton = {
    marginTop: "20px",
    padding: "12px 25px",
    border: "none",
    borderRadius: "10px",
    background: "#d98eac",
    color: "white",
    cursor: "pointer",
    fontSize: "16px"
};

export default Cart;