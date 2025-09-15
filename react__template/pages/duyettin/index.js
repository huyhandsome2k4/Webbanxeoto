"use client"

import React, { useState, useEffect, useRef } from "react"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Button } from "primereact/button"
import { Toast } from "primereact/toast"
import { Calendar } from "primereact/calendar" // Thêm Calendar component
import { Dropdown } from "primereact/dropdown" // Thêm Dropdown component
import axios from "axios"

const AdminIndex = () => {
  const [listings, setListings] = useState([])
  const [selectedListings, setSelectedListings] = useState(null)
  const [deleteDialog, setDeleteDialog] = useState(false)
  const [selectedListing, setSelectedListing] = useState(null)
  const [globalFilter, setGlobalFilter] = useState("")
  const [dateFilter, setDateFilter] = useState(null) // Thêm state cho bộ lọc ngày
  const [sortOrder, setSortOrder] = useState("desc") // Thêm state cho thứ tự sắp xếp
  const toast = useRef(null)
  const dt = useRef(null)

  // Fetch listings
  const fetchListings = async () => {
    try {
      const response = await axios.get("http://localhost:5000/hangcho")
      setListings(response.data)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to fetch listings", life: 3000 })
    }
  }

  useEffect(() => {
    fetchListings()
  }, [])

  // Approve listing
  const approveListing = async (ma_xe) => {
    try {
      const response = await axios.post("http://localhost:5000/hangcho/approve", { ma_xe })
      toast.current.show({ severity: "success", summary: "Success", detail: "Listing approved", life: 3000 })
      fetchListings() // Refresh the listings
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to approve listing", life: 3000 })
    }
  }

  // Reject listing
  const rejectListing = async (ma_xe) => {
    try {
      const response = await axios.post("http://localhost:5000/hangcho/reject", { ma_xe })
      toast.current.show({ severity: "success", summary: "Success", detail: "Listing rejected", life: 3000 })
      fetchListings() // Refresh the listings
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to reject listing", life: 3000 })
    }
  }

  // Action buttons for each row (approve, reject)
  const actionBodyTemplate = (rowData) => {
    return (
      <React.Fragment>
        <Button label="Approve" icon="pi pi-check" className="mr-2" onClick={() => approveListing(rowData.ma_xe)} />
        <Button label="Reject" icon="pi pi-times" severity="danger" onClick={() => rejectListing(rowData.ma_xe)} />
      </React.Fragment>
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
      const response = await axios.get("http://localhost:5000/hangcho/by-date", {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
        },
      })
      setListings(response.data)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Failed to filter by date", life: 3000 })
    }
  }

  // Sort by date
  const sortByDate = async (order) => {
    try {
      const response = await axios.get("http://localhost:5000/hangcho/sorted-by-date", {
        params: { sortOrder: order },
      })
      setListings(response.data)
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

  const header = (
    <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      <h4 className="m-0">Listing Management</h4>
      <div className="flex align-items-center">
        <div className="mr-3">
          <span className="p-float-label">
            <Calendar
              id="dateFilter"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.value)
                if (Array.isArray(e.value) && e.value.length === 2) {
                  filterByDateRange(e.value[0], e.value[1])
                }
              }}
              selectionMode="range"
              readOnlyInput
              showIcon
            />
            <label htmlFor="dateFilter">Lọc theo ngày</label>
          </span>
        </div>
        <div className="mr-3">
          <span className="p-float-label">
            <Dropdown
              id="sortOrder"
              value={sortOrder}
              options={sortOptions}
              onChange={(e) => sortByDate(e.value)}
              className="w-full"
            />
            <label htmlFor="sortOrder">Sắp xếp</label>
          </span>
        </div>
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <input type="text" onInput={(e) => setGlobalFilter(e.target.value)} placeholder="Search Listings" />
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
          value={listings}
          selection={selectedListings}
          onSelectionChange={(e) => setSelectedListings(e.value)}
          dataKey="ma_xe"
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25]}
          paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
          globalFilter={globalFilter}
          header={header}
        >
          <Column selectionMode="multiple" exportable={false}></Column>
          <Column field="ma_xe" header="Mã xe" sortable></Column>
          <Column field="hang_xe" header="Hãng xe" sortable></Column>
          <Column field="dong_xe" header="Model" sortable></Column>
          <Column field="nam_san_xuat" header="Năm sản xuất" sortable></Column>
          <Column field="gia" header="Giá" sortable></Column>
          <Column field="so_km_da_di" header="Số km đã đi" sortable></Column>
          <Column field="loai_nhien_lieu" header="Loại nhiên liệu" sortable></Column>
          <Column field="hop_so" header="Hộp số " sortable></Column>
          <Column field="mau_sac" header="Màu sắc" sortable></Column>
          <Column field="tinh_trang" header="Tình trạng" sortable></Column>
          <Column field="mo_ta" header="Mô tả" sortable></Column>
          <Column field="image_url" header="Ảnh" sortable></Column>
          <Column field="ngay_dang" header="Ngày đăng" body={dateBodyTemplate} sortable></Column>
          <Column body={actionBodyTemplate} exportable={false}></Column>
        </DataTable>
      </div>
    </div>
  )
}

export default AdminIndex
