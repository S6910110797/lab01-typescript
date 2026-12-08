type ProductCategory = "CPU" | "GPU" | "RAM" | "Storage" ;

interface Product {
    id : number ;
    name : string ;
    category : ProductCategory ;
    price : number ;
    stock : number ;
    inActive : boolean ;
}

interface OrderItem {
    productId : number ;
    quantity : number ;
}

const products : Product[] = [
    { id : 1 , name : "AMD Ryzen 9 5900X" , category : "CPU" , price : 14900 , stock : 10 , isActive : true },
    { id : 2 , name : "Index 3 rd Gen" , category : "CPU" ,price :12000 , stock : 5 , isActive : true },
    { id : 3 , name : "NVIDIA RTX 3080" , category : "GPU" , price : 25000 , stock : 5 , isActive : true },
    { id : 4 , name : "Kingston Fury Beast 16GB DDR5" , category : "RAM" , price : 2500 , stock : 10 , isActive : true },
    { id : 5 , name : "Samsung 990 Pro" , category : "Storage" , price : 15000 , stock : 10 , isActive : false },
    { id : 6 , name : "Intel Core i9-12900K" , category : "CPU" , price : 25000 , stock : 5 , isActive : true },
    { id : 7 , name : "Western Digital SN750" , category : "Storage" , price : 15000 , stock : 20 , isActive : true },
    { id : 8 , name : "NVIDIA RTX 5050" , category : "GPU" , price : 20000 , stock : 0 , isActive : true}

]

function getAvailableProducts(productList : Product[]) : Product[] {
    return productList.filter(product => product.isActive && product.stock > 0);
}

function applyDiscountByCategory(productList : Product[], category : ProductCategory, discountPercentage : number) : Product[] {
    if (discountPercentage < 0 || discountPercentage > 100) {
        throw new Error("ส่วนลดต้องอยู่ระหว่าง 0 ถึง 100");
    }
    return productList.map(product => {
        if (product.category == category) {
            const discountedPrice = Math.round(product.price*(1 - discountPercentage / 100));
            return { ...product, price : discountedPrice };
        }
        return product;
    });
}

function calculateInventoryValue(productList : Product[]) : number { 
    return productList.reduce((totalValue, product) => totalValue + (product.price * product.stock), 0);
}

function summarizeInventoryByCategory(productList : Product[]) : Record<string, number> {
    return productList.reduce<Record<string, number>>((summary, product) => {
        const itemValue = product.price * product.stock;
        summary[product.category] = (summary[product.category] || 0) + itemValue;
        return summary;
    }, {});
}
    



// Self-check ข้อ 1: เรียกใช้ทั้ง 4 ฟังก์ชันกับ mock data
//console.log("=== 1. สินค้าที่พร้อมขาย (getAvailableProducts) ===");
//console.log(getAvailableProducts(products));

//console.log("\n=== 2. ลดราคาหมวด CPU 10% (applyDiscountByCategory) ===");
//console.log(applyDiscountByCategory(products, "CPU", 10));

// Self-check ข้อ 2: ทดสอบ discountPercent ที่ผิดปกติ (-10 และ 150)
//console.log("\n=== 3. ทดสอบส่วนลดผิดปกติ (-10% และ 150%) ===");
//try {
//    applyDiscountByCategory(products, "CPU", -10);
//} catch (error) {
 //   console.log("ดัก Error กรณี -10% สำเร็จ:", (error as Error).message);
//}

//try {
//    applyDiscountByCategory(products, "GPU", 150);
//} catch (error) {
//    console.log("ดัก Error กรณี 150% สำเร็จ:", (error as Error).message);
//}

// Self-check ข้อ 3: เช็กผลรวมแยกหมวดหมู่เทียบกับยอดรวมทั้งหมด
//console.log("\n=== 4. ตรวจสอบยอดรวมสต็อกทั้งหมด กับ ผลรวมแยกหมวดหมู่ ===");
//const totalInventory = calculateInventoryValue(products);
//const summaryByCategory = summarizeInventoryByCategory(products);
//const sumOfCategories = Object.values(summaryByCategory).reduce((sum, val) => sum + val, 0);

//console.log("มูลค่าสต็อกรวมทั้งหมด:", totalInventory.toLocaleString(), "บาท");
//console.log("สรุปแยกตามหมวดหมู่:", summaryByCategory);
//console.log("ผลรวมทุกหมวดหมู่ตรงกับยอดรวมทั้งหมดหรือไม่:", totalInventory === sumOfCategories);

function fetchProductById(id : number) : Promise<Product> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const found = products.find(p => p.id === id);
            if (found) {
                resolve(found);
            } else {
                reject(new Error(`ไม่พบสินค้าที่มี id = ${id}`));
            }
        }, 1000);   
    });
}

async function processCustomerOrder(items: OrderItem[]): Promise<void> {
    console.log("\n--- กำลังตรวจสอบรายการสั่งซื้อ ---");

    const successfulItems: { name: string; quantity: number; subtotal: number }[] = [];
    const failedItems: { productId: number; reason: string }[] = [];

    for (const item of items) {
        try {
            // 1. ตรวจสอบ quantity ต้องเป็นจำนวนเต็มบวกเท่านั้น ก่อนดึงข้อมูล/ตรวจสต็อก
            if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
                throw new Error(`จำนวนสั่งซื้อไม่ถูกต้อง (${item.quantity}): ต้องเป็นจำนวนเต็มบวกมากกว่า 0`);
            }

            // 2. ดึงข้อมูลสินค้าทีละรายการตามลำดับ (Sequential)
            const product = await fetchProductById(item.productId);

            // 3. ตรวจสอบสถานะการขายและจำนวนสต็อก
            if (!product.isActive) {
                throw new Error(`สินค้า "${product.name}" ปิดการจำหน่ายชั่วคราว`);
            }
            if (product.stock < item.quantity) {
                throw new Error(`สต็อก "${product.name}" ไม่พอ (สั่ง ${item.quantity} ชิ้น, มีในคลัง ${product.stock} ชิ้น)`);
            }

            // 4. หากผ่านทุกเงื่อนไข บันทึกลงรายการสำเร็จ
            successfulItems.push({
                name: product.name,
                quantity: item.quantity,
                subtotal: product.price * item.quantity,
            });
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            failedItems.push({
                productId: item.productId,
                reason,
            });
        }
    }

    // 5. สรุปใบเสร็จออกทาง console.log
    console.log("\n========== ใบเสร็จรับเงิน ==========");
    if (successfulItems.length > 0) {
        console.log("รายการที่สั่งซื้อสำเร็จ:");
        successfulItems.forEach((s) => {
            console.log(`  - ${s.name} x${s.quantity} = ${s.subtotal.toLocaleString()} บาท`);
        });
        const grandTotal = successfulItems.reduce((sum, s) => sum + s.subtotal, 0);
        console.log(`ยอดรวมสุทธิ: ${grandTotal.toLocaleString()} บาท`);
    } else {
        console.log("ไม่มีรายการที่สั่งซื้อสำเร็จ");
    }

    if (failedItems.length > 0) {
        console.log("\nรายการที่ถูกข้าม (ไม่สำเร็จ):");
        failedItems.forEach((f) => {
            console.log(`  - Product ID ${f.productId}: ${f.reason}`);
        });
    }
    console.log("===================================\n");
}

// ==========================================
// ส่วนทดสอบ Self-Check ขั้นตอนที่ 3 (ครบทั้ง 4 เคส)
// ==========================================
async function runOrderTests() {
    console.log(">>> เคสที่ 1: สั่งซื้อปกติ (สำเร็จทุกรายการ) <<<");
    await processCustomerOrder([
        { productId: 1, quantity: 1 }, // AMD Ryzen 9 5900X (14,900)
        { productId: 5, quantity: 2 }, // Samsung 990 Pro x2 (30,000)
    ]);

    console.log(">>> เคสที่ 2-4: ทดสอบ ID ไม่มีจริง, สต็อกไม่พอ, และ quantity เป็น 0 / ติดลบ <<<");
    await processCustomerOrder([
        { productId: 3, quantity: 1 },   // สำเร็จ: NVIDIA RTX 3080 (25,000)
        { productId: 999, quantity: 1 }, // ล้มเหลว: productId ไม่มีอยู่จริง
        { productId: 8, quantity: 5 },   // ล้มเหลว: สต็อกไม่พอ (RTX 5050 มี 2 สั่ง 5)
        { productId: 6, quantity: 0 },   // ล้มเหลว: quantity เป็น 0
        { productId: 7, quantity: -2 },  // ล้มเหลว: quantity ติดลบ
    ]);
}

runOrderTests();