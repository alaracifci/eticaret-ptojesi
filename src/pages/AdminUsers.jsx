import {
    useEffect,
    useState
} from "react";

import {
    useNavigate
} from "react-router-dom";

import {
    getAllUsersForAdmin
} from "../services/adminService";

function AdminUsers() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // 5.GÜN - Firebase'de kayıtlı kullanıcılar admin kullanıcı listesine getirildi.
    useEffect(() => {
        const loadUsers = async () => {
            try {
                const data =
                    await getAllUsersForAdmin();

                setUsers(data);
            } catch (error) {
                console.error(
                    "Admin kullanıcı listesi hatası:",
                    error
                );

                alert(
                    "Kullanıcılar getirilirken bir hata oluştu."
                );
            } finally {
                setLoading(false);
            }
        };

        loadUsers();
    }, []);

    return (
        <div style={pageStyle}>
            {/* 5.GÜN - Kullanıcılar sayfasından admin paneline dönüş butonu eklendi. */}
            <button
                onClick={() => navigate("/admin")}
                style={backButtonStyle}
            >
                ← Admin Paneline Dön
            </button>

            <h1>👤 Kullanıcılar</h1>

            <p style={descriptionStyle}>
                Sisteme kayıtlı kullanıcılar ve rolleri
                listelenmektedir.
            </p>

            {loading ? (
                <p>Kullanıcılar yükleniyor...</p>
            ) : users.length === 0 ? (
                <div style={emptyStyle}>
                    Kayıtlı kullanıcı bulunmuyor.
                </div>
            ) : (
                <div style={tableContainerStyle}>
                    <table style={tableStyle}>
                        <thead>
                            <tr>
                                <th style={headerCellStyle}>
                                    E-posta
                                </th>

                                <th style={headerCellStyle}>
                                    Rol
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td style={cellStyle}>
                                        {user.email ||
                                            "E-posta bilgisi yok"}
                                    </td>

                                    <td style={cellStyle}>
                                        {/* 5.GÜN - Kullanıcının admin veya normal kullanıcı rolü farklı görünümle gösterildi. */}
                                        <span
                                            style={{
                                                ...roleStyle,
                                                background:
                                                    user.role ===
                                                    "admin"
                                                        ? "#ffd6e5"
                                                        : "#e9ecef"
                                            }}
                                        >
                                            {user.role ||
                                                "user"}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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

const tableContainerStyle = {
    overflowX: "auto",
    background: "#fff",
    padding: "20px",
    borderRadius: "18px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.07)"
};

const tableStyle = {
    width: "100%",
    borderCollapse: "collapse"
};

const headerCellStyle = {
    textAlign: "left",
    padding: "15px",
    borderBottom: "2px solid #ddd"
};

const cellStyle = {
    padding: "15px",
    borderBottom: "1px solid #eee"
};

const roleStyle = {
    display: "inline-block",
    padding: "7px 14px",
    borderRadius: "20px",
    fontWeight: "bold"
};

const emptyStyle = {
    background: "#fff",
    padding: "35px",
    borderRadius: "18px",
    textAlign: "center"
};

export default AdminUsers;