import { v2 as cloudinary } from "cloudinary"
import Product from "../models/Product.js"

// Thêm sản phẩm : /api/product/add
export const addProduct = async (req, res)=>{
    try {
        let productData = JSON.parse(req.body.productData)

        // Loại bỏ trường _id hoặc id nếu client vô tình gửi lên giá trị rỗng/null
        if (productData.hasOwnProperty('_id')) delete productData._id;
        if (productData.hasOwnProperty('id')) delete productData.id;

        const images = req.files

        let imagesUrl = await Promise.all(
            images.map(async (item)=>{
                let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
                return result.secure_url
            })
        )

        // Tạo sản phẩm mới (MongoDB sẽ tự sinh _id chuẩn ObjectId)
        await Product.create({...productData, image: imagesUrl})

        res.json({success: true, message: "Đã thêm sản phẩm thành công"})

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}


// Lấy danh sách sản phẩm : /api/product/list
export const productList = async (req, res)=>{
    try {
        const products = await Product.find({})
        res.json({success: true, products})
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

// Lấy chi tiết một sản phẩm : /api/product/id
export const productById = async (req, res)=>{
    try {
        const { id } = req.body
        const product = await Product.findById(id)
        
        if (!product) {
            return res.json({ success: false, message: "Không tìm thấy sản phẩm" })
        }
        
        res.json({success: true, product})
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

// Thay đổi trạng thái còn hàng/hết hàng : /api/product/stock
export const changeStock = async (req, res)=>{
    try {
        const { id, inStock } = req.body
        await Product.findByIdAndUpdate(id, {inStock})
        res.json({success: true, message: "Đã cập nhật kho hàng"})
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

// Xóa sản phẩm : /api/product/delete
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.body
        const deletedProduct = await Product.findByIdAndDelete(id)

        if (!deletedProduct) {
            return res.json({ success: false, message: "Không tìm thấy sản phẩm để xóa" })
        }

        res.json({ success: true, message: "Xóa sản phẩm thành công" })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

// Cập nhật sản phẩm : /api/product/update
export const updateProduct = async (req, res) => {
    try {
        let productData = JSON.parse(req.body.productData)
        const { id } = productData

        if (!id) {
            return res.json({ success: false, message: "Thiếu ID sản phẩm" })
        }

        const images = req.files
        let updatedData = { ...productData }

        // Nếu người dùng tải lên ảnh mới thì upload Cloudinary
        if (images && images.length > 0) {
            let imagesUrl = await Promise.all(
                images.map(async (item) => {
                    let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                    return result.secure_url
                })
            )
            updatedData.image = imagesUrl
        }

        await Product.findByIdAndUpdate(id, updatedData)
        res.json({ success: true, message: "Cập nhật sản phẩm thành công" })

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}