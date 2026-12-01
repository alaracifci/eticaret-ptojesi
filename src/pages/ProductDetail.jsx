import {
    useEffect,
    useState
} from "react";

import {
    useNavigate,
    useParams
} from "react-router-dom";

import {
    doc,
    getDoc
} from "firebase/firestore";

import {
    db
} from "../firebase";

import {
    addToCart
} from "../services/cartService";

function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();

    // 3.GÜN - Firestore'dan getirilen ürün bilgilerini tutar.
    const [urun, setUrun] = useState(null);

    // 3.GÜN - Ürün bilgileri getirilirken sayfanın durumunu kontrol eder.
    const [yukleniyor, setYukleniyor] =
        useState(true);

    // 1.GÜN - Kullanıcının seçtiği bedeni tutar.
    const [beden, setBeden] = useState("");

    // 1.GÜN - Kullanıcının seçtiği rengi tutar.
    const [renk, setRenk] = useState("");

    const [sepeteEkleniyor, setSepeteEkleniyor] =
        useState(false);

    // 3.GÜN - URL'deki ürün kimliğine göre ürün detayları Firestore'dan getirilir.
    useEffect(() => {
        const urunuGetir = async () => {
            try {
                const urunReferansi = doc(
                    db,
                    "urunler",
                    id
                );

                const urunSnapshot = await getDoc(
                    urunReferansi
                );

                if (!urunSnapshot.exists()) {
                    setUrun(null);

                    return;
                }

                const urunBilgileri = {
                    id: urunSnapshot.id,
                    ...urunSnapshot.data()
                };

                setUrun(urunBilgileri);

                setBeden(
                    urunBilgileri.bedenler?.[0] ||
                    ""
                );

                setRenk(
                    urunBilgileri.renkler?.[0] ||
                    ""
                );
            } catch (error) {
                console.error(
                    "Ürün detayını getirme hatası:",
                    error
                );

                setUrun(null);
            } finally {
                setYukleniyor(false);
            }
        };

        urunuGetir();
    }, [id]);

    // 5.GÜN - Sepete ekleme işlemi ana sayfadan kaldırılarak yalnızca ürün detay sayfasında bırakıldı.
    const handleSepeteEkle = async () => {
        if (
            urun.bedenler?.length > 0 &&
            !beden
        ) {
            alert(
                "Lütfen bir beden seçin."
            );

            return;
        }

        if (
            urun.renkler?.length > 0 &&
            !renk
        ) {
            alert(
                "Lütfen bir renk seçin."
            );

            return;
        }

        try {
            setSepeteEkleniyor(true);

            await addToCart(
                urun,
                beden,
                renk
            );

            alert(
                "Ürün sepete eklendi ✅"
            );
        } catch (error) {
            console.error(
                "Sepete ekleme hatası:",
                error
            );

            alert(
                error.message ||
                "Sepete eklenirken hata oluştu."
            );
        } finally {
            setSepeteEkleniyor(false);
        }
    };

    if (yukleniyor) {
        return (
            <div style={messageContainerStyle}>
                <h2>Ürün yükleniyor...</h2>
            </div>
        );
    }

    if (!urun) {
        return (
            <div style={messageContainerStyle}>
                <h2>Ürün bulunamadı.</h2>

                <button
                    style={backButtonStyle}
                    onClick={() =>
                        navigate("/anasayfa")
                    }
                >
                    ← Ana Sayfaya Dön
                </button>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            <button
                style={backButtonStyle}
                onClick={() =>
                    navigate("/anasayfa")
                }
            >
                ← Ürünlere Dön
            </button>

            <div style={containerStyle}>
                <div style={imageContainerStyle}>
                    <img
                        src={urun.resim}
                        alt={urun.isim}
                        style={imageStyle}
                    />
                </div>

                <div style={infoStyle}>
                    <p style={categoryStyle}>
                        {urun.kategori}
                    </p>

                    <h1>{urun.isim}</h1>

                    <h2 style={priceStyle}>
                        {Number(
                            urun.fiyat
                        ).toLocaleString(
                            "tr-TR"
                        )}{" "}
                        TL
                    </h2>

                    <p style={descriptionStyle}>
                        {urun.aciklama ||
                            "Bu ürün için açıklama bulunmuyor."}
                    </p>

                    <hr style={dividerStyle} />

                    {urun.renkler?.length > 0 && (
                        <>
                            <h3>Renk Seçimi</h3>

                            <div style={optionsStyle}>
                                {urun.renkler.map(
                                    (item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() =>
                                                setRenk(
                                                    item
                                                )
                                            }
                                            style={
                                                renk === item
                                                    ? activeOptionButtonStyle
                                                    : optionButtonStyle
                                            }
                                        >
                                            {item}
                                        </button>
                                    )
                                )}
                            </div>
                        </>
                    )}

                    {urun.bedenler?.length > 0 && (
                        <>
                            <h3>Beden Seçimi</h3>

                            <div style={optionsStyle}>
                                {urun.bedenler.map(
                                    (item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() =>
                                                setBeden(
                                                    item
                                                )
                                            }
                                            style={
                                                beden === item
                                                    ? activeOptionButtonStyle
                                                    : optionButtonStyle
                                            }
                                        >
                                            {item}
                                        </button>
                                    )
                                )}
                            </div>
                        </>
                    )}

                    <button
                        type="button"
                        onClick={handleSepeteEkle}
                        disabled={sepeteEkleniyor}
                        style={{
                            ...cartButtonStyle,
                            cursor: sepeteEkleniyor
                                ? "not-allowed"
                                : "pointer",
                            opacity: sepeteEkleniyor
                                ? 0.6
                                : 1
                        }}
                    >
                        {sepeteEkleniyor
                            ? "Sepete Ekleniyor..."
                            : "🛒 Sepete Ekle"}
                    </button>
                </div>
            </div>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#f7f7f7",
    padding: "30px"
};

const containerStyle = {
    maxWidth: "1100px",
    margin: "20px auto",
    display: "flex",
    gap: "50px",
    padding: "35px",
    alignItems: "flex-start",
    background: "#fff",
    borderRadius: "20px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.08)",
    flexWrap: "wrap"
};

const imageContainerStyle = {
    flex: "1 1 400px"
};

const imageStyle = {
    width: "100%",
    maxHeight: "520px",
    objectFit: "cover",
    borderRadius: "15px"
};

const infoStyle = {
    flex: "1 1 350px"
};

const categoryStyle = {
    display: "inline-block",
    padding: "7px 13px",
    background: "#ffd6e5",
    borderRadius: "20px",
    marginTop: 0
};

const priceStyle = {
    marginTop: "15px",
    marginBottom: "20px"
};

const descriptionStyle = {
    color: "#555",
    lineHeight: "1.6"
};

const dividerStyle = {
    margin: "25px 0",
    border: "none",
    borderTop: "1px solid #ddd"
};

const optionsStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "25px"
};

const optionButtonStyle = {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    background: "#fff",
    cursor: "pointer"
};

const activeOptionButtonStyle = {
    ...optionButtonStyle,
    border: "1px solid #111",
    background: "#111",
    color: "#fff"
};

const cartButtonStyle = {
    marginTop: "20px",
    width: "100%",
    padding: "15px",
    borderRadius: "10px",
    border: "none",
    background: "#111",
    color: "#fff",
    fontSize: "16px"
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

const messageContainerStyle = {
    minHeight: "70vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center"
};

export default ProductDetail;