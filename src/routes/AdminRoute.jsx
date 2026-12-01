import {
    useEffect,
    useState
} from "react";

import {
    Navigate
} from "react-router-dom";

import {
    onAuthStateChanged
} from "firebase/auth";

import {
    doc,
    getDoc
} from "firebase/firestore";

import {
    auth,
    db
} from "../firebase";

function AdminRoute({ children }) {
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isAuthenticated, setIsAuthenticated] =
        useState(false);

    // 5.GÜN - Firebase kullanıcı bilgisi yüklendikten sonra admin rolü kontrol edilir.
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(
            auth,
            async (user) => {
                if (!user) {
                    setIsAuthenticated(false);
                    setIsAdmin(false);
                    setLoading(false);

                    return;
                }

                setIsAuthenticated(true);

                try {
                    const userReference = doc(
                        db,
                        "kullanicilar",
                        user.uid
                    );

                    const userSnapshot = await getDoc(
                        userReference
                    );

                    const userIsAdmin =
                        userSnapshot.exists() &&
                        userSnapshot.data().role === "admin";

                    setIsAdmin(userIsAdmin);
                } catch (error) {
                    console.error(
                        "Admin yetki kontrolü hatası:",
                        error
                    );

                    setIsAdmin(false);
                } finally {
                    setLoading(false);
                }
            }
        );

        return () => unsubscribe();
    }, []);

    if (loading) {
        return (
            <div style={loadingStyle}>
                <h2>Yetki kontrol ediliyor...</h2>
            </div>
        );
    }

    // 5.GÜN - Giriş yapmayan kullanıcı admin sayfasına erişmeye çalışırsa giriş sayfasına yönlendirilir.
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/"
                replace
            />
        );
    }

    // 5.GÜN - Admin rolüne sahip olmayan kullanıcı ana sayfaya yönlendirilir.
    if (!isAdmin) {
        return (
            <Navigate
                to="/anasayfa"
                replace
            />
        );
    }

    return children;
}

const loadingStyle = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
};

export default AdminRoute;