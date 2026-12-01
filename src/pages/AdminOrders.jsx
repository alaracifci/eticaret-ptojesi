import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    getAllOrdersForAdmin,
    updateOrderStatusForAdmin
} from "../services/adminService";

const orderStatuses = [
    "Hazırlanıyor",
    "Kargoya Verildi",
    "Tamamlandı",
    "İptal Edildi"
];

function AdminOrders() {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const [updatingOrderId, setUpdatingOrderId] =
        useState(null);

    // 5.GÜN - Bütün kullanıcıların siparişleri admin sipariş yönetimi sayfasına getirildi.
    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data =
                    await getAllOrdersForAdmin();

                setOrders(data);
            } catch (error) {
                console.error(
                    "Admin sipariş listesi hatası:",
                    error
                );

                alert(
                    "Siparişler getirilirken bir hata oluştu."
                );
            } finally {
                setLoading(false);
            }
        };

        loadOrders();
    }, []);

    // 5.GÜN - Adminin seçilen siparişin durumunu değiştirebilmesi sağlandı.
    const handleStatusChange = async (
        order,
        newStatus
    ) => {
        try {
            setUpdatingOrderId(
                `${order.userId}-${order.id}`
            );

            await updateOrderStatusForAdmin(
                order.userId,
                order.id,
                newStatus
            );

            // 5.GÜN - Güncellenen sipariş durumu sayfa yenilenmeden ekrana yansıtıldı.
            setOrders((currentOrders) =>
                currentOrders.map((currentOrder) =>
                    currentOrder.id === order.id &&
                    currentOrder.userId === order.userId
                        ? {
                            ...currentOrder,
                            siparisDurumu: newStatus
                        }
                        : currentOrder
                )
            );

            alert("Sipariş durumu güncellendi.");
        } catch (error) {
            console.error(
                "Sipariş durumu güncelleme hatası:",
                error
            );

            alert(
                "Sipariş durumu güncellenirken hata oluştu."
            );
        } finally {
            setUpdatingOrderId(null);
        }
    };

    // 5.GÜN - Firebase Timestamp bilgisi okunabilir tarih biçimine dönüştürüldü.
    const formatDate = (timestamp) => {
        if (!timestamp?.toDate) {
            return "Tarih bilgisi yok";
        }

        return timestamp
            .toDate()
            .toLocaleString("tr-TR");
    };

    return (
        <div style={pageStyle}>
            {/* 5.GÜN - Sipariş yönetimi sayfasından admin paneline dönüş butonu eklendi. */}
            <button
                onClick={() => navigate("/admin")}
                style={backButtonStyle}
            >
                ← Admin Paneline Dön
            </button>

            <h1>🛒 Sipariş Yönetimi</h1>

            <p style={descriptionStyle}>
                Tüm kullanıcıların siparişlerini
                görüntüleyebilir ve durumlarını
                değiştirebilirsiniz.
            </p>

            {loading ? (
                <p>Siparişler yükleniyor...</p>
            ) : orders.length === 0 ? (
                <div style={emptyStyle}>
                    Henüz sipariş bulunmuyor.
                </div>
            ) : (
                <div style={ordersContainerStyle}>
                    {orders.map((order) => {
                        const orderUniqueId =
                            `${order.userId}-${order.id}`;

                        const updating =
                            updatingOrderId === orderUniqueId;

                        return (
                            <div
                                key={orderUniqueId}
                                style={orderCardStyle}
                            >
                                <div style={orderHeaderStyle}>
                                    <div>
                                        <strong>
                                            Müşteri
                                        </strong>

                                        <p>
                                            {order.kullaniciEmail ||
                                                "E-posta bilgisi yok"}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>
                                            Sipariş Tarihi
                                        </strong>

                                        <p>
                                            {formatDate(
                                                order.olusturulmaTarihi
                                            )}
                                        </p>
                                    </div>

                                    <div>
                                        <strong>
                                            Toplam Tutar
                                        </strong>

                                        <p>
                                            {Number(
                                                order.toplamTutar || 0
                                            ).toLocaleString(
                                                "tr-TR"
                                            )}{" "}
                                            TL
                                        </p>
                                    </div>
                                </div>

                                <p style={orderNumberStyle}>
                                    <strong>
                                        Sipariş Numarası:
                                    </strong>{" "}
                                    {order.id}
                                </p>

                                <hr />

                                {/* 5.GÜN - Siparişin içindeki ürünler admin ekranında listelendi. */}
                                <div style={productsStyle}>
                                    {order.urunler?.map(
                                        (product, index) => (
                                            <div
                                                key={
                                                    product.id ||
                                                    `${order.id}-${index}`
                                                }
                                                style={
                                                    productStyle
                                                }
                                            >
                                                <img
                                                    src={
                                                        product.resim
                                                    }
                                                    alt={
                                                        product.isim
                                                    }
                                                    style={
                                                        imageStyle
                                                    }
                                                />

                                                <div>
                                                    <strong>
                                                        {
                                                            product.isim
                                                        }
                                                    </strong>

                                                    <p>
                                                        Adet:{" "}
                                                        {
                                                            product.adet
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        )
                                    )}
                                </div>

                                {/* 5.GÜN - Sipariş durumunun değiştirilebilmesi için seçim alanı eklendi. */}
                                <div style={statusAreaStyle}>
                                    <label>
                                        <strong>
                                            Sipariş Durumu
                                        </strong>
                                    </label>

                                    <select
                                        value={
                                            order.siparisDurumu ||
                                            "Hazırlanıyor"
                                        }
                                        disabled={updating}
                                        onChange={(event) =>
                                            handleStatusChange(
                                                order,
                                                event.target.value
                                            )
                                        }
                                        style={{
                                            ...selectStyle,
                                            cursor: updating
                                                ? "not-allowed"
                                                : "pointer",
                                            opacity: updating
                                                ? 0.6
                                                : 1
                                        }}
                                    >
                                        {orderStatuses.map(
                                            (status) => (
                                                <option
                                                    key={status}
                                                    value={status}
                                                >
                                                    {status}
                                                </option>
                                            )
                                        )}
                                    </select>

                                    {updating && (
                                        <span>
                                            Güncelleniyor...
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

const pageStyle = {
    minHeight: "100vh",
    background: "#f6f7f9",
    padding: "35px"
};

const backButtonStyle = {
    padding: "10px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#111",
    color: "#fff",
    cursor: "pointer"
};

const descriptionStyle = {
    color: "#666",
    marginBottom: "30px"
};

const ordersContainerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "22px"
};

const orderCardStyle = {
    background: "#fff",
    padding: "25px",
    borderRadius: "18px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.07)"
};

const orderHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap"
};

const orderNumberStyle = {
    wordBreak: "break-all",
    color: "#555"
};

const productsStyle = {
    display: "flex",
    flexWrap: "wrap",
    gap: "15px",
    marginTop: "18px"
};

const productStyle = {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#f7f7f7",
    padding: "10px",
    borderRadius: "12px",
    minWidth: "220px"
};

const imageStyle = {
    width: "65px",
    height: "65px",
    objectFit: "cover",
    borderRadius: "10px"
};

const statusAreaStyle = {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginTop: "22px",
    flexWrap: "wrap"
};

const selectStyle = {
    padding: "10px 15px",
    borderRadius: "10px",
    border: "1px solid #ccc"
};

const emptyStyle = {
    background: "#fff",
    padding: "35px",
    borderRadius: "18px",
    textAlign: "center"
};

export default AdminOrders;