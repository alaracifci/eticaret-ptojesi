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
    getDoc,
    updateDoc
} from "firebase/firestore";

import {
    db
} from "../firebase";

function UpdateProduct() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [urun, setUrun] = useState({
        isim: "",
        fiyat: "",
        kategori: "",
        resim: "",
        aciklama: "",
        bedenler: [],
        renkler: []
    });

    const [yukleniyor, setYukleniyor] =
        useState(true);

    const [guncelleniyor, setGuncelleniyor] =
        useState(false);

    // 5.GÜN - Güncellenecek ürün bilgileri Firestore'dan getirilerek forma dolduruldu.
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
                    alert("Ürün bulunamadı.");

                    navigate(
                        "/admin/products",
                        {
                            replace: true
                        }
                    );

                    return;
                }

                const urunBilgileri =
                    urunSnapshot.data();

                setUrun({
                    isim:
                        urunBilgileri.isim || "",
                    fiyat:
                        urunBilgileri.fiyat || "",
                    kategori:
                        urunBilgileri.kategori || "",
                    resim:
                        urunBilgileri.resim || "",
                    aciklama:
                        urunBilgileri.aciklama || "",
                    bedenler:
                        urunBilgileri.bedenler || [],
                    renkler:
                        urunBilgileri.renkler || []
                });
            } catch (error) {
                console.error(
                    "Ürünü getirme hatası:",
                    error
                );

                alert(
                    "Ürün bilgileri getirilirken hata oluştu."
                );
            } finally {
                setYukleniyor(false);
            }
        };

        urunuGetir();
    }, [id, navigate]);

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setUrun((currentProduct) => ({
            ...currentProduct,
            [name]: value
        }));
    };

    // 5.GÜN - Adminin yeni bir ürün fotoğrafı seçerek mevcut fotoğrafı değiştirebilmesi sağlandı.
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

    // 5.GÜN - Düzenlenen ürün bilgileri Firebase üzerinde güncellendi.
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !urun.isim.trim() ||
            !urun.kategori ||
            !urun.resim
        ) {
            alert(
                "Ürün adı, kategori ve fotoğraf alanı zorunludur."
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
            setGuncelleniyor(true);

            const urunReferansi = doc(
                db,
                "urunler",
                id
            );

            await updateDoc(
                urunReferansi,
                {
                    isim:
                        urun.isim.trim(),
                    fiyat,
                    kategori:
                        urun.kategori,
                    resim:
                        urun.resim,
                    aciklama:
                        urun.aciklama.trim(),
                    bedenler:
                        urun.bedenler,
                    renkler:
                        urun.renkler
                }
            );

            alert(
                "Ürün Firebase'de güncellendi ✅"
            );

            // 5.GÜN - Güncelleme tamamlandıktan sonra admin ürün yönetimi sayfasına yönlendirme yapıldı.
            navigate("/admin/products");
        } catch (error) {
            console.error(
                "Ürün güncelleme hatası:",
                error
            );

            alert(
                "Ürün güncellenirken hata oluştu."
            );
        } finally {
            setGuncelleniyor(false);
        }
    };

    if (yukleniyor) {
        return (
            <div style={loadingStyle}>
                <h2>Ürün yükleniyor...</h2>
            </div>
        );
    }

    return (
        <div style={pageStyle}>
            <form
                onSubmit={handleSubmit}
                style={formStyle}
            >
                {/* 5.GÜN - Güncelleme sayfasından admin ürün yönetimine güvenli dönüş butonu eklendi. */}
                <button
                    type="button"
                    onClick={() =>
                        navigate(
                            "/admin/products"
                        )
                    }
                    style={backButtonStyle}
                >
                    ← Ürün Yönetimine Dön
                </button>

                <h2>✏️ Ürünü Güncelle</h2>

                <p style={descriptionStyle}>
                    Ürün bilgilerini düzenleyip
                    kaydedebilirsiniz.
                </p>

                <label style={labelStyle}>
                    Ürün adı
                </label>

                <input
                    type="text"
                    name="isim"
                    placeholder="Ürün adı"
                    value={urun.isim}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <label style={labelStyle}>
                    Fiyat
                </label>

                <input
                    type="number"
                    min="0"
                    name="fiyat"
                    placeholder="Fiyat"
                    value={urun.fiyat}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                />

                <label style={labelStyle}>
                    Kategori
                </label>

                <select
                    name="kategori"
                    value={urun.kategori}
                    onChange={handleChange}
                    required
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
                    name="aciklama"
                    placeholder="Ürün açıklaması"
                    value={urun.aciklama}
                    onChange={handleChange}
                    style={textareaStyle}
                />

                <label style={labelStyle}>
                    Yeni ürün fotoğrafı
                </label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={fileInputStyle}
                />

                {urun.resim && (
                    <img
                        src={urun.resim}
                        alt={urun.isim}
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

                {/* 5.GÜN - Güncelleme sırasında tekrar işlem yapılmasını önleyen yüklenme durumu eklendi. */}
                <button
                    type="submit"
                    disabled={guncelleniyor}
                    style={{
                        ...updateButtonStyle,
                        cursor: guncelleniyor
                            ? "not-allowed"
                            : "pointer",
                        opacity: guncelleniyor
                            ? 0.6
                            : 1
                    }}
                >
                    {guncelleniyor
                        ? "Güncelleniyor..."
                        : "Değişiklikleri Kaydet"}
                </button>
            </form>
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-start",
    background: "#f5f5f5",
    padding: "40px 20px"
};

const formStyle = {
    background: "#fff",
    padding: "35px",
    borderRadius: "20px",
    width: "100%",
    maxWidth: "600px",
    boxShadow: "0 5px 20px rgba(0,0,0,0.1)"
};

const backButtonStyle = {
    marginBottom: "15px",
    padding: "10px 16px",
    background: "#e9ecef",
    border: "none",
    borderRadius: "8px",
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
    borderRadius: "10px",
    border: "1px solid #ddd"
};

const textareaStyle = {
    ...inputStyle,
    height: "100px",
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
    padding: "8px 12px",
    background: "#f5f5f5",
    borderRadius: "8px"
};

const updateButtonStyle = {
    width: "100%",
    padding: "14px",
    background: "#000",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "16px",
    marginTop: "10px"
};

const loadingStyle = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
};

export default UpdateProduct;