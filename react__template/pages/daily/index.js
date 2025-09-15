"use client"

import React, { useState, useEffect, useRef } from "react"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { InputText } from "primereact/inputtext"
import { Toast } from "primereact/toast"
import { Calendar } from "primereact/calendar" // Thêm Calendar component
import { Dropdown } from "primereact/dropdown" // Thêm Dropdown component
import carService from "./otoService" // This should match the service you create for xe_o_to

const CarIndex = () => {
  const [car, setCar] = useState({})
  const [cars, setCars] = useState([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [selectedCars, setSelectedCars] = useState(null)
  const [carDialog, setCarDialog] = useState(false)
  const [deleteCarDialog, setDeleteCarDialog] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [dateFilter, setDateFilter] = useState(null) // Thêm state cho bộ lọc ngày
  const [sortOrder, setSortOrder] = useState("desc") // Thêm state cho thứ tự sắp xếp
  const [deleteMultipleCarsDialog, setDeleteMultipleCarsDialog] = useState(false)

  const toast = useRef(null)
  const dt = useRef(null)

  // Fetch all cars
  const showData = async () => {
    try {
      const data = await carService.getAllCars()
      setCars(data)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Could not fetch cars", life: 3000 })
    }
  }

  useEffect(() => {
    showData()
  }, [])

  // Open the dialog for creating a new car
  const openNew = () => {
    setCar({
      hang_xe: "",
      dong_xe: "",
      nam_san_xuat: "",
      gia: "",
      so_km_da_di: 0,
      loai_nhien_lieu: "",
      hop_so: "",
      mau_sac: "",
      tinh_trang: "",
      mo_ta: "",
      image_url: "",
      // Không cần thêm ngay_dang vì MySQL sẽ tự động thêm
    })
    setSubmitted(false)
    setCarDialog(true)
  }

  const saveCar = async () => {
    setSubmitted(true)
    const _cars = [...cars]
    const _car = { ...car }
  
    // Nếu có ngày đăng, chuyển đổi nó thành định dạng phù hợp với MySQL (YYYY-MM-DD HH:MM:SS)
    if (_car.ngay_dang) {
      _car.ngay_dang = new Date(_car.ngay_dang).toISOString().slice(0, 19).replace('T', ' ');
    }
  
    const formData = new FormData()
    if (_car.image_url) {
      formData.append("file", _car.image_url)
    }
  
    try {
      let response
      if (_car.ma_xe) {
        const index = findIndexById(_car.ma_xe)
        if (index !== -1) {
          _cars[index] = _car
          response = await carService.updateCar(_car, formData) // Cập nhật xe
          toast.current.show({
            severity: "success",
            summary: "Success",
            detail: "Car updated successfully",
            life: 3000,
          })
        }
      } else {
        response = await carService.addCar(_car, formData) // Thêm xe mới
        _car.ma_xe = response.ma_xe
        _cars.push(_car)
        toast.current.show({ severity: "success", summary: "Success", detail: "Car added successfully", life: 3000 })
      }
  
      setCars(_cars) // Cập nhật danh sách xe
      setCarDialog(false) // Đóng dialog
      setCar({}) // Reset form
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to save car", life: 3000 })
    }
  }
  
  
  

  const hideDialog = () => {
    setSubmitted(false)
    setCarDialog(false)
  }

  const hideDeleteCarDialog = () => {
    setDeleteCarDialog(false)
  }

  // Delete car
  const deleteCar = async () => {
    try {
      await carService.deleteCar(car.ma_xe)
      setCars(cars.filter((val) => val.ma_xe !== car.ma_xe))
      setDeleteCarDialog(false)
      toast.current.show({ severity: "success", summary: "Success", detail: "Car deleted successfully", life: 3000 })
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Could not delete the car", life: 3000 })
    }
  }

  const confirmDeleteCar = (car) => {
    setCar(car)
    setDeleteCarDialog(true)
  }

  // Find car by ID
  const findIndexById = (id) => cars.findIndex((car) => car.ma_xe === id)

  const onInputChange = (e, field) => {
    const value = e.target.value
    setCar((prevCar) => ({
      ...prevCar,
      [field]: value,
    }))
  }

  const exportCSV = () => {
    dt.current.exportCSV()
  }

  const actionBodyTemplate = (rowData) => {
    return (
      <React.Fragment>
        <Button icon="pi pi-pencil" className="mr-2" onClick={() => editCar(rowData)} />
        <Button icon="pi pi-trash" severity="danger" onClick={() => confirmDeleteCar(rowData)} />
      </React.Fragment>
    )
  }

  const editCar = (car) => {
    setCar({ ...car })
    setCarDialog(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Store the actual file object in state
      setCar((prevCar) => ({
        ...prevCar,
        image_url: file, // Store the file object, not just the name
      }));
      
      // Create preview URL for display
      const previewURL = URL.createObjectURL(file);
      setPreviewImage(previewURL);
    }
  }

  const imageBodyTemplate = (rowData) => {
    return (
      <img
        src={`/layout/images/${rowData.image_url}`}
        alt="Car Image"
        style={{ width: "80px", height: "auto", borderRadius: "4px" }}
      />
    )
  }

  // Format date for display
  const formatDate = (value) => {
    if (!value) return ""

    // Nếu value là chuỗi ISO, chuyển thành đối tượng Date
    const date = typeof value === "string" ? new Date(value) : value

    return new Intl.DateTimeFormat("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  // Date template for the DataTable
  const dateBodyTemplate = (rowData) => {
    return formatDate(rowData.ngay_dang)
  }

  // Filter by date range
  const filterByDateRange = async (startDate, endDate) => {
    if (!startDate || !endDate) return

    try {
      const data = await carService.getCarsByDateRange(startDate.toISOString(), endDate.toISOString())
      setCars(data)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to filter by date", life: 3000 })
    }
  }

  // Sort by date
  const sortByDate = async (order) => {
    try {
      const data = await carService.getCarsSortedByDate(order)
      setCars(data)
      setSortOrder(order)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to sort by date", life: 3000 })
    }
  }

  // Sort options
  const sortOptions = [
    { label: "Mới nhất trước", value: "desc" },
    { label: "Cũ nhất trước", value: "asc" },
  ]

  const carDialogFooter = (
    <React.Fragment>
      <Button label="Cancel" icon="pi pi-times" outlined onClick={hideDialog} />
      <Button label="Save" icon="pi pi-check" onClick={saveCar} />
    </React.Fragment>
  )

  const deleteCarDialogFooter = (
    <React.Fragment>
      <Button label="No" icon="pi pi-times" outlined onClick={hideDeleteCarDialog} />
      <Button label="Yes" icon="pi pi-check" severity="danger" onClick={deleteCar} />
    </React.Fragment>
  )

  const header = (
    <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      <h4 className="m-0">Car Management</h4>
      <div className="flex align-items-center">
        <div className="mr-3">
        </div>
        <div className="mr-3">
    
        </div>
        <Button icon="pi pi-plus" severity="success" onClick={openNew} tooltip="Add Car" />
        <Button
          icon="pi pi-trash"
          severity="danger"
          onClick={() => setDeleteMultipleCarsDialog(true)}
          disabled={!selectedCars || !selectedCars.length}
          tooltip="Delete Selected Cars"
        />
        <Button icon="pi pi-upload" onClick={exportCSV} tooltip="Export CSV" />
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText type="search" onInput={(e) => setGlobalFilter(e.target.value)} placeholder="Search Cars" />
        </span>
      </div>
    </div>
  )

  return (
    <div>
      <Toast ref={toast} />
      <div className="card">
        <DataTable
          ref={dt}
          value={cars}
          selection={selectedCars}
          onSelectionChange={(e) => setSelectedCars(e.value)}
          dataKey="ma_xe"
          paginator
          rows={10}
          rowsPerPageOptions={[2, 5, 10, 25]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          globalFilter={globalFilter}
          header={header}
        >
          <Column selectionMode="multiple" exportable={false}></Column>
          <Column field="ma_xe" header="ID" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="hang_xe" header="Brand" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="dong_xe" header="Model" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="nam_san_xuat" header="Year" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="gia" header="Price" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="so_km_da_di" header="Kilometers" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="loai_nhien_lieu" header="Fuel Type" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="hop_so" header="Transmission" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="mau_sac" header="Color" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="tinh_trang" header="Condition" sortable style={{ minWidth: "12rem" }}></Column>
          <Column field="mo_ta" header="Description" sortable style={{ minWidth: "12rem" }}></Column>
          <Column
            field="ngay_dang"
            header="Ngày đăng"
            body={dateBodyTemplate}
            sortable
            style={{ minWidth: "12rem" }}
          ></Column>
          <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: "12rem" }}></Column>
          <Column field="image_url" header="Image" body={imageBodyTemplate} style={{ minWidth: "12rem" }}></Column>
        </DataTable>
      </div>

      <Dialog visible={carDialog} style={{ width: "32rem" }} footer={carDialogFooter} onHide={hideDialog}>
        <div className="field">
          {/* <label htmlFor="ma_xe">ID</label>
                  <InputText id="ma_xe" value={car.ma_xe} onChange={(e) => onInputChange(e, 'ma_xe')} /> */}
        </div>
        <div className="field">
          <label htmlFor="hang_xe">Hãng Xe</label>
          <InputText id="hang_xe" value={car.hang_xe} onChange={(e) => onInputChange(e, "hang_xe")} />
        </div>
        <div className="field">
          <label htmlFor="dong_xe">Dòng Xe</label>
          <InputText id="dong_xe" value={car.dong_xe} onChange={(e) => onInputChange(e, "dong_xe")} />
        </div>
        <div className="field">
          <label htmlFor="nam_san_xuat">Năm</label>
          <InputText
            id="nam_san_xuat"
            type="number"
            value={car.nam_san_xuat}
            onChange={(e) => onInputChange(e, "nam_san_xuat")}
          />
        </div>
        <div className="field">
          <label htmlFor="gia">Giá</label>
          <InputText id="gia" type="number" value={car.gia} onChange={(e) => onInputChange(e, "gia")} />
        </div>
        <div className="field">
          <label htmlFor="so_km_da_di">Kilometers</label>
          <InputText
            id="so_km_da_di"
            type="number"
            value={car.so_km_da_di}
            onChange={(e) => onInputChange(e, "so_km_da_di")}
          />
        </div>
        <div className="field">
          <label htmlFor="loai_nhien_lieu">Loại Nhiên Liệu</label>
          <InputText
            id="loai_nhien_lieu"
            value={car.loai_nhien_lieu}
            onChange={(e) => onInputChange(e, "loai_nhien_lieu")}
          />
        </div>
        <div className="field">
          <label htmlFor="hop_so">Hộp số</label>
          <InputText id="hop_so" value={car.hop_so} onChange={(e) => onInputChange(e, "hop_so")} />
        </div>
        <div className="field">
          <label htmlFor="mau_sac">Màu sắc</label>
          <InputText id="mau_sac" value={car.mau_sac} onChange={(e) => onInputChange(e, "mau_sac")} />
        </div>
        <div className="field">
          <label htmlFor="tinh_trang">Tình trạng</label>
          <InputText id="tinh_trang" value={car.tinh_trang} onChange={(e) => onInputChange(e, "tinh_trang")} />
        </div>
       
        <div className="field">
          <label htmlFor="mo_ta">Mô tả</label>
          <InputText id="mo_ta" value={car.mo_ta} onChange={(e) => onInputChange(e, "mo_ta")} />
        </div>
        <div className="field">
          <label htmlFor="image_url">Car Image</label>
          <input type="file" id="image_url" onChange={(e) => handleImageChange(e)} />
        </div>

        {previewImage && (
          <img src={previewImage || "/placeholder.svg"} alt="Preview" style={{ width: "150px", height: "auto" }} />
        )}
      </Dialog>

      <Dialog
        visible={deleteCarDialog}
        style={{ width: "32rem" }}
        footer={deleteCarDialogFooter}
        onHide={hideDeleteCarDialog}
      >
        <div className="confirmation-content">
          <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: "2rem" }} />
          <span>Are you sure you want to delete this car?</span>
        </div>
      </Dialog>
    </div>
  )
}

export default CarIndex
