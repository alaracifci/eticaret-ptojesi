import {
    collection,
    collectionGroup,
    deleteDoc,
    doc,
    getDocs,
    updateDoc
} from "firebase/firestore";

import { db } from "../firebase";

// 5.GÜN - Admin ürün yönetimi sayfasında gösterilmek üzere bütün ürünleri Firebase'den getirir.
export async function getAllProductsForAdmin() {
    const snapshot = await getDocs(
        collection(db, "urunler")
    );

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
    }));
}

// 5.GÜN - Adminin seçtiği ürünü Firebase'deki urunler koleksiyonundan siler.
export async function deleteProductForAdmin(productId) {
    await deleteDoc(
        doc(
            db,
            "urunler",
            productId
        )
    );
}

// 5.GÜN - Firebase'de kayıtlı kullanıcıları admin kullanıcı listesi için getirir.
export async function getAllUsersForAdmin() {
    const snapshot = await getDocs(
        collection(db, "kullanicilar")
    );

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
    }));
}

// 5.GÜN - Bütün kullanıcıların siparisler alt koleksiyonlarında bulunan siparişleri getirir.
export async function getAllOrdersForAdmin() {
    const snapshot = await getDocs(
        collectionGroup(db, "siparisler")
    );

    const orders = snapshot.docs.map((document) => {
        const userDocument = document.ref.parent.parent;

        return {
            id: document.id,
            userId: userDocument?.id || "",
            ...document.data()
        };
    });

    // 5.GÜN - Admin sipariş ekranında en yeni siparişin önce gösterilmesini sağlar.
    return orders.sort((firstOrder, secondOrder) => {
        const firstDate =
            firstOrder.olusturulmaTarihi?.toMillis?.() || 0;

        const secondDate =
            secondOrder.olusturulmaTarihi?.toMillis?.() || 0;

        return secondDate - firstDate;
    });
}

// 5.GÜN - Adminin seçilen siparişin durumunu Firebase üzerinde değiştirmesini sağlar.
export async function updateOrderStatusForAdmin(
    userId,
    orderId,
    orderStatus
) {
    const orderReference = doc(
        db,
        "kullanicilar",
        userId,
        "siparisler",
        orderId
    );

    await updateDoc(orderReference, {
        siparisDurumu: orderStatus
    });
}

// 5.GÜN - Admin panelindeki ürün, sipariş ve kullanıcı sayılarını hesaplar.
export async function getAdminDashboardStatistics() {
    const [
        productsSnapshot,
        usersSnapshot,
        ordersSnapshot
    ] = await Promise.all([
        getDocs(collection(db, "urunler")),
        getDocs(collection(db, "kullanicilar")),
        getDocs(collectionGroup(db, "siparisler"))
    ]);

    return {
        productCount: productsSnapshot.size,
        orderCount: ordersSnapshot.size,
        userCount: usersSnapshot.size
    };
}