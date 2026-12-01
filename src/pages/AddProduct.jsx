import {
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    addDoc,
    collection
} from "firebase/firestore";

import {
    db
} from "../firebase";

function AddProduct() {
    const navigate = useNavigate();

    const [urun, setUrun] = useState({
        isim: "",
        fiyat: "",
        kategori: "",
        aciklama: "",
        resim: "",
        bedenler: [],
        renkler: []
    });

    const [kaydediliyor, setKaydediliyor] =
        useState(false);

    // 5.GÜN - Bilgisayardan seçilen ürün fotoğrafı önizleme ve kayıt için Base64 formatına dönüştürüldü.
    const handleImageUpload = (event) => {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        if (!file.type.startsWith("image/")) {
            alert(
                "Lütfen geçerli bir resim dosyası seçin."
            );

            event.target.value = "";

            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setUrun((currentProduct) => ({
                ...currentProduct,
                resim: reader.result
            }));
        };

        reader.onerror = () => {
            alert(
                "Fotoğraf okunurken bir hata oluştu."
            );
        };

        reader.readAsDataURL(file);
    };

    const kaydet = async () => {
        if (
            !urun.isim.trim() ||
            !urun.fiyat ||
            !urun.kategori ||
            !urun.resim
        ) {
            alert(
                "Ürün adı, fiyat, kategori ve fotoğraf alanı zorunludur."
            );

            return;
        }

        const fiyat = Number(urun.fiyat);

        if (
            Number.isNaN(fiyat) ||
            fiyat <= 0
        ) {
            alert(
                "Lütfen geçerli bir fiyat girin."
            );

            return;
        }

        try {
            setKaydediliyor(true);

            const yeniUrun = {
                isim: urun.isim.trim(),
                fiyat,
                kategori: urun.kategori,
                aciklama:
                    urun.aciklama.trim(),
                resim: urun.resim,
                bedenler: urun.bedenler,
                renkler: urun.renkler
            };

            await addDoc(
                collection(db, "urunler"),
                yeniUrun
            );

            alert(
                "Ürün Firebase'e eklendi ✅"
            );

            // 5.GÜN - Yeni ürün eklendikten sonra admin ürün yönetimi sayfasına yönlendirme yapıldı.
            navigate("/admin/products");
        } catch (error) {
            console.error(
                "Ürün ekleme hatası:",
                error
            );

            alert(
                "Ürün eklenirken bir hata oluştu."
            );
        } finally {
            setKaydediliyor(false);
        }
    };

    const bedenSec = (beden) => {
        setUrun((currentProduct) => ({
            ...currentProduct,
            bedenler:
                currentProduct.bedenler.includes(
                    beden
                )
                    ? currentProduct.bedenler.filter(
                        (item) =>
                            item !== beden
                    )
                    : [
                        ...currentProduct.bedenler,
                        beden
                    ]
        }));
    };

    const renkSec = (renk) => {
        setUrun((currentProduct) => ({
            ...currentProduct,
            renkler:
                currentProduct.renkler.includes(
                    renk
                )
                    ? currentProduct.renkler.filter(
                        (item) =>
                            item !== renk
                    )
                    : [
                        ...currentProduct.renkler,
                        renk
                    ]
        }));
    };

    return (
        <div style={pageStyle}>
            <div style={formContainerStyle}>
                {/* 5.GÜN - Ürün ekleme sayfasından admin paneline ve ürün yönetimine dönüş butonları eklendi. */}
                <div style={navigationButtonsStyle}>
                    <button
                        type="button"
                        onClick={() =>
                            navigate("/admin")
                        }
                        style={secondaryButtonStyle}
                    >
                        ← Admin Paneli
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/products"
                            )
                        }
                        style={secondaryButtonStyle}
                    >
                        📦 Ürünleri Gör
                    </button>
                </div>

                <h2>➕ Ürün Ekle</h2>

                <p style={descriptionStyle}>
                    Yeni ürünün bilgilerini doldurun.
                </p>

                <label style={labelStyle}>
                    Ürün adı
                </label>

                <input
                    value={urun.isim}
                    placeholder="Ürün adı"
                    onChange={(event) =>
                        setUrun({
                            ...urun,
                            isim:
                                event.target.value
                        })
                    }
                    style={inputStyle}
                />

                <label style={labelStyle}>
                    Fiyat
                </label>

                <input
                    type="number"
                    min="0"
                    value={urun.fiyat}
                    placeholder="Fiyat"
                    onChange={(event) =>
                        setUrun({
                            ...urun,
                            fiyat:
                                event.target.value
                        })
                    }
                    style={inputStyle}
                />

                <label style={labelStyle}>
                    Kategori
                </label>

                <select
                    value={urun.kategori}
                    onChange={(event) =>
                        setUrun({
                            ...urun,
                            kategori:
                                event.target.value
                        })
                    }
                    style={inputStyle}
                >
                    <option value="">
                        Kategori seçin
                    </option>

                    <option value="Elbise">
                        Elbise
                    </option>

                    <option value="Etek">
                        Etek
                    </option>

                    <option value="Pantolon">
                        Pantolon
                    </option>

                    <option value="Tişört">
                        Tişört
                    </option>

                    <option value="Gömlek">
                        Gömlek
                    </option>

                    <option value="Ceket">
                        Ceket
                    </option>
                </select>

                <label style={labelStyle}>
                    Açıklama
                </label>

                <textarea
                    value={urun.aciklama}
                    placeholder="Ürün açıklaması"
                    onChange={(event) =>
                        setUrun({
                            ...urun,
                            aciklama:
                                event.target.value
                        })
                    }
                    style={textareaStyle}
                />

                <label style={labelStyle}>
                    Ürün fotoğrafı
                </label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={fileInputStyle}
                />

                {/* 5.GÜN - Seçilen ürün fotoğrafı kaydetmeden önce admin kullanıcıya gösterildi. */}
                {urun.resim && (
                    <img
                        src={urun.resim}
                        alt="Ürün önizleme"
                        style={previewImageStyle}
                    />
                )}

                <h4>Bedenler</h4>

                <div style={optionsStyle}>
                    {[
                        "S",
                        "M",
                        "L",
                        "XL"
                    ].map((beden) => (
                        <label
                            key={beden}
                            style={optionLabelStyle}
                        >
                            <input
                                type="checkbox"
                                checked={
                                    urun.bedenler.includes(
                                        beden
                                    )
                                }
                                onChange={() =>
                                    bedenSec(beden)
                                }
                            />

                            {beden}
                        </label>
                    ))}
                </div>

                <h4>Renkler</h4>

                <div style={optionsStyle}>
                    {[
                        "Siyah",
                        "Beyaz",
                        "Kırmızı"
                    ].map((renk) => (
                        <label
                            key={renk}
                            style={optionLabelStyle}
                        >
                            <input
                                type="checkbox"
                                checked={
                                    urun.renkler.includes(
                                        renk
                                    )
                                }
                                onChange={() =>
                                    renkSec(renk)
                                }
                            />

                            {renk}
                        </label>
                    ))}
                </div>

                <button
                    type="button"
                    onClick={kaydet}
                    disabled={kaydediliyor}
                    style={{
                        ...saveButtonStyle,
                        cursor: kaydediliyor
                            ? "not-allowed"
                            : "pointer",
                        opacity: kaydediliyor
                            ? 0.6
                            : 1
                    }}
                >
                    {kaydediliyor
                        ? "Kaydediliyor..."
                        : "Ürünü Kaydet"}
                </button>
            </div>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#f5f5f5",
    padding: "40px 20px"
};

const formContainerStyle = {
    maxWidth: "650px",
    margin: "auto",
    padding: "35px",
    background: "#fff",
    borderRadius: "20px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.08)"
};

const navigationButtonsStyle = {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "25px"
};

const secondaryButtonStyle = {
    padding: "10px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#e9ecef",
    cursor: "pointer"
};

const descriptionStyle = {
    color: "#666",
    marginBottom: "25px"
};

const labelStyle = {
    display: "block",
    marginBottom: "7px",
    fontWeight: "bold"
};

const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px",
    marginBottom: "18px",
    border: "1px solid #ddd",
    borderRadius: "10px"
};

const textareaStyle = {
    ...inputStyle,
    height: "110px",
    resize: "vertical"
};

const fileInputStyle = {
    width: "100%",
    marginBottom: "15px"
};

const previewImageStyle = {
    width: "100%",
    height: "230px",
    objectFit: "cover",
    borderRadius: "15px",
    marginBottom: "20px"
};

const optionsStyle = {
    display: "flex",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "20px"
};

const optionLabelStyle = {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "#f5f5f5",
    padding: "8px 12px",
    borderRadius: "8px"
};

const saveButtonStyle = {
    width: "100%",
    background: "#000",
    color: "#fff",
    padding: "14px",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    marginTop: "10px"
};

export default AddProduct;