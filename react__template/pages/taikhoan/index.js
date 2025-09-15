"use client"

import React, { useState, useEffect, useRef } from "react"
import { DataTable } from "primereact/datatable"
import { Column } from "primereact/column"
import { Button } from "primereact/button"
import { Dialog } from "primereact/dialog"
import { InputText } from "primereact/inputtext"
import { Password } from "primereact/password"
import { Calendar } from "primereact/calendar"
import { Dropdown } from "primereact/dropdown"
import { Toast } from "primereact/toast"
import taiKhoanService from "./taiKhoanService"

const TaiKhoanIndex = () => {
  const [account, setAccount] = useState({
    ma_tai_khoan: null,
    email: "",
    mat_khau: "",
    quyen_truy_cap: "user",
    ten_tai_khoan: "",
    ho_ten: "",
    ngay_sinh: null,
    dia_chi: "",
    so_dien_thoai: "",
  })
  const [accounts, setAccounts] = useState([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [selectedAccounts, setSelectedAccounts] = useState(null)
  const [accountDialog, setAccountDialog] = useState(false)
  const [deleteAccountDialog, setDeleteAccountDialog] = useState(false)
  const [deleteMultipleAccountsDialog, setDeleteMultipleAccountsDialog] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)

  const toast = useRef(null)
  const dt = useRef(null)

  const accessRightOptions = [
    { label: "User", value: "user" },
    { label: "Admin", value: "admin" },
  ]

  // Fetch all accounts
  const showData = async () => {
    try {
      setLoading(true)
      const data = await taiKhoanService.getAllAccounts()
      setAccounts(data)
      setLoading(false)
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Could not fetch accounts", life: 3000 })
      setLoading(false)
    }
  }

  useEffect(() => {
    showData()
  }, [])

  // Open the dialog for creating a new account
  const openNew = () => {
    setAccount({
      ma_tai_khoan: null,
      email: "",
      mat_khau: "",
      quyen_truy_cap: "user",
      ten_tai_khoan: "",
      ho_ten: "",
      ngay_sinh: null,
      dia_chi: "",
      so_dien_thoai: "",
    })
    setSubmitted(false)
    setAccountDialog(true)
  }

  // Save account (create or update)
  const saveAccount = async () => {
    setSubmitted(true)

    // Basic validation
    if (!account.email || !account.ten_tai_khoan || !account.ho_ten) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Please fill in all required fields",
        life: 3000,
      })
      return
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(account.email)) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Please enter a valid email address",
        life: 3000,
      })
      return
    }

    // Phone validation (optional)
    if (account.so_dien_thoai && !/^\d{10,11}$/.test(account.so_dien_thoai)) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Phone number should be 10-11 digits",
        life: 3000,
      })
      return
    }

    // Password validation for new accounts
    if (!account.ma_tai_khoan && (!account.mat_khau || account.mat_khau.length < 6)) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Password must be at least 6 characters",
        life: 3000,
      })
      return
    }

    try {
      const _accounts = [...accounts]
      const _account = { ...account }

      if (_account.ma_tai_khoan) {
        // Update existing account
        await taiKhoanService.updateAccount(_account)
        const index = findIndexById(_account.ma_tai_khoan)
        if (index !== -1) {
          _accounts[index] = _account
          toast.current.show({
            severity: "success",
            summary: "Success",
            detail: "Account updated successfully",
            life: 3000,
          })
        }
      } else {
        // Create new account
        if (!_account.mat_khau) {
          toast.current.show({
            severity: "error",
            summary: "Error",
            detail: "Password is required for new accounts",
            life: 3000,
          })
          return
        }
        const response = await taiKhoanService.addAccount(_account)
        _account.ma_tai_khoan = response.id
        _accounts.push(_account)
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "Account added successfully",
          life: 3000,
        })
      }

      setAccounts(_accounts)
      setAccountDialog(false)
      setAccount({
        ma_tai_khoan: null,
        email: "",
        mat_khau: "",
        quyen_truy_cap: "user",
        ten_tai_khoan: "",
        ho_ten: "",
        ngay_sinh: null,
        dia_chi: "",
        so_dien_thoai: "",
      })
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: error.message, life: 3000 })
    }
  }

  const hideDialog = () => {
    setSubmitted(false)
    setAccountDialog(false)
  }

  const hideDeleteAccountDialog = () => {
    setDeleteAccountDialog(false)
  }

  const hideDeleteMultipleAccountsDialog = () => {
    setDeleteMultipleAccountsDialog(false)
  }

  // Delete account
  const deleteAccount = async () => {
    try {
      await taiKhoanService.deleteAccount(account.ma_tai_khoan)
      setAccounts(accounts.filter((val) => val.ma_tai_khoan !== account.ma_tai_khoan))
      setDeleteAccountDialog(false)
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Account deleted successfully",
        life: 3000,
      })
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Could not delete the account", life: 3000 })
    }
  }

  // Delete multiple accounts
  const deleteMultipleAccounts = async () => {
    try {
      for (const account of selectedAccounts) {
        await taiKhoanService.deleteAccount(account.ma_tai_khoan)
      }

      setAccounts(accounts.filter((val) => !selectedAccounts.includes(val)))
      setDeleteMultipleAccountsDialog(false)
      setSelectedAccounts(null)
      toast.current.show({
        severity: "success",
        summary: "Success",
        detail: "Accounts deleted successfully",
        life: 3000,
      })
    } catch (error) {
      toast.current.show({ severity: "error", summary: "Error", detail: "Could not delete the accounts", life: 3000 })
    }
  }

  const confirmDeleteAccount = (account) => {
    setAccount(account)
    setDeleteAccountDialog(true)
  }

  const confirmDeleteMultiple = () => {
    setDeleteMultipleAccountsDialog(true)
  }

  // Find account by ID
  const findIndexById = (id) => accounts.findIndex((account) => account.ma_tai_khoan === id)

  const onInputChange = (e, field) => {
    const value = e.target.value
    setAccount((prevAccount) => ({
      ...prevAccount,
      [field]: value,
    }))
  }

  const onDateChange = (e, field) => {
    const value = e.value
    setAccount((prevAccount) => ({
      ...prevAccount,
      [field]: value,
    }))
  }

  const onDropdownChange = (e, field) => {
    const value = e.value
    setAccount((prevAccount) => ({
      ...prevAccount,
      [field]: value,
    }))
  }

  const exportCSV = () => {
    dt.current.exportCSV()
  }

  const actionBodyTemplate = (rowData) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-pencil"
          className="p-button-rounded p-button-success mr-2"
          onClick={() => editAccount(rowData)}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger"
          onClick={() => confirmDeleteAccount(rowData)}
        />
      </React.Fragment>
    )
  }

  const editAccount = (account) => {
    // Create a copy and set password to empty to avoid showing/updating the hashed password
    setAccount({ ...account, mat_khau: "" })
    setAccountDialog(true)
  }

  // Format date for display
  const formatDate = (value) => {
    if (!value) return ""
    return new Date(value).toLocaleDateString()
  }

  const dateBodyTemplate = (rowData) => {
    return formatDate(rowData.ngay_sinh)
  }

  const accountDialogFooter = (
    <React.Fragment>
      <Button label="Cancel" icon="pi pi-times" className="p-button-text" onClick={hideDialog} />
      <Button label="Save" icon="pi pi-check" onClick={saveAccount} />
    </React.Fragment>
  )

  const deleteAccountDialogFooter = (
    <React.Fragment>
      <Button label="No" icon="pi pi-times" className="p-button-text" onClick={hideDeleteAccountDialog} />
      <Button label="Yes" icon="pi pi-check" className="p-button-danger" onClick={deleteAccount} />
    </React.Fragment>
  )

  const deleteMultipleAccountsDialogFooter = (
    <React.Fragment>
      <Button label="No" icon="pi pi-times" className="p-button-text" onClick={hideDeleteMultipleAccountsDialog} />
      <Button label="Yes" icon="pi pi-check" className="p-button-danger" onClick={deleteMultipleAccounts} />
    </React.Fragment>
  )

  const header = (
    <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
      <h4 className="m-0">Quản lý tài khoản</h4>
      <div className="flex gap-2">
        <Button label="Thêm mới" icon="pi pi-plus" className="p-button-success" onClick={openNew} />
        <Button
          label="Xóa đã chọn"
          icon="pi pi-trash"
          className="p-button-danger"
          onClick={confirmDeleteMultiple}
          disabled={!selectedAccounts || !selectedAccounts.length}
        />
        <Button label="Export CSV" icon="pi pi-upload" className="p-button-help" onClick={exportCSV} />
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText type="search" onInput={(e) => setGlobalFilter(e.target.value)} placeholder="Tìm kiếm..." />
        </span>
      </div>
    </div>
  )

  return (
    <div className="card">
      <Toast ref={toast} />

      <DataTable
        ref={dt}
        value={accounts}
        selection={selectedAccounts}
        onSelectionChange={(e) => setSelectedAccounts(e.value)}
        dataKey="ma_tai_khoan"
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} accounts"
        globalFilter={globalFilter}
        header={header}
        loading={loading}
        responsiveLayout="scroll"
        emptyMessage="No accounts found."
      >
        <Column selectionMode="multiple" exportable={false} style={{ width: "3rem" }}></Column>
        <Column field="ma_tai_khoan" header="ID" sortable style={{ minWidth: "4rem" }}></Column>
        <Column field="email" header="Email" sortable style={{ minWidth: "14rem" }}></Column>
        <Column field="ten_tai_khoan" header="Tên tài khoản" sortable style={{ minWidth: "10rem" }}></Column>
        <Column field="ho_ten" header="Họ tên" sortable style={{ minWidth: "10rem" }}></Column>
        <Column
          field="ngay_sinh"
          header="Ngày sinh"
          body={dateBodyTemplate}
          sortable
          style={{ minWidth: "8rem" }}
        ></Column>
        <Column field="so_dien_thoai" header="Số điện thoại" sortable style={{ minWidth: "8rem" }}></Column>
        <Column field="quyen_truy_cap" header="Quyền" sortable style={{ minWidth: "6rem" }}></Column>
        <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: "8rem" }}></Column>
      </DataTable>

      <Dialog
        visible={accountDialog}
        style={{ width: "450px" }}
        header="Chi tiết tài khoản"
        modal
        className="p-fluid"
        footer={accountDialogFooter}
        onHide={hideDialog}
      >
        <div className="field">
          <label htmlFor="email">Email*</label>
          <InputText
            id="email"
            value={account.email}
            onChange={(e) => onInputChange(e, "email")}
            required
            className={submitted && !account.email ? "p-invalid" : ""}
          />
          {submitted && !account.email && <small className="p-error">Email is required.</small>}
        </div>

        <div className="field">
          <label htmlFor="mat_khau">
            {account.ma_tai_khoan ? "Mật khẩu (để trống nếu không thay đổi)" : "Mật khẩu*"}
          </label>
          <Password
            id="mat_khau"
            value={account.mat_khau}
            onChange={(e) => onInputChange(e, "mat_khau")}
            toggleMask
            className={submitted && !account.ma_tai_khoan && !account.mat_khau ? "p-invalid" : ""}
            feedback={false}
          />
          {submitted && !account.ma_tai_khoan && !account.mat_khau && (
            <small className="p-error">Password is required for new accounts.</small>
          )}
        </div>

        <div className="field">
          <label htmlFor="ten_tai_khoan">Tên tài khoản*</label>
          <InputText
            id="ten_tai_khoan"
            value={account.ten_tai_khoan}
            onChange={(e) => onInputChange(e, "ten_tai_khoan")}
            required
            className={submitted && !account.ten_tai_khoan ? "p-invalid" : ""}
          />
          {submitted && !account.ten_tai_khoan && <small className="p-error">Username is required.</small>}
        </div>

        <div className="field">
          <label htmlFor="ho_ten">Họ tên*</label>
          <InputText
            id="ho_ten"
            value={account.ho_ten}
            onChange={(e) => onInputChange(e, "ho_ten")}
            required
            className={submitted && !account.ho_ten ? "p-invalid" : ""}
          />
          {submitted && !account.ho_ten && <small className="p-error">Full name is required.</small>}
        </div>

        <div className="field">
          <label htmlFor="ngay_sinh">Ngày sinh</label>
          <Calendar
            id="ngay_sinh"
            value={account.ngay_sinh ? new Date(account.ngay_sinh) : null}
            onChange={(e) => onDateChange(e, "ngay_sinh")}
            dateFormat="dd/mm/yy"
            showIcon
          />
        </div>

        <div className="field">
          <label htmlFor="dia_chi">Địa chỉ</label>
          <InputText id="dia_chi" value={account.dia_chi} onChange={(e) => onInputChange(e, "dia_chi")} />
        </div>

        <div className="field">
          <label htmlFor="so_dien_thoai">Số điện thoại</label>
          <InputText
            id="so_dien_thoai"
            value={account.so_dien_thoai}
            onChange={(e) => onInputChange(e, "so_dien_thoai")}
          />
        </div>

        <div className="field">
          <label htmlFor="quyen_truy_cap">Quyền truy cập</label>
          <Dropdown
            id="quyen_truy_cap"
            value={account.quyen_truy_cap}
            options={accessRightOptions}
            onChange={(e) => onDropdownChange(e, "quyen_truy_cap")}
            placeholder="Chọn quyền truy cập"
          />
        </div>
      </Dialog>

      <Dialog
        visible={deleteAccountDialog}
        style={{ width: "450px" }}
        header="Xác nhận"
        modal
        footer={deleteAccountDialogFooter}
        onHide={hideDeleteAccountDialog}
      >
        <div className="confirmation-content">
          <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: "2rem" }} />
          {account && (
            <span>
              Bạn có chắc chắn muốn xóa tài khoản <b>{account.ho_ten}</b>?
            </span>
          )}
        </div>
      </Dialog>

      <Dialog
        visible={deleteMultipleAccountsDialog}
        style={{ width: "450px" }}
        header="Xác nhận"
        modal
        footer={deleteMultipleAccountsDialogFooter}
        onHide={hideDeleteMultipleAccountsDialog}
      >
        <div className="confirmation-content">
          <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: "2rem" }} />
          {selectedAccounts && <span>Bạn có chắc chắn muốn xóa {selectedAccounts.length} tài khoản đã chọn?</span>}
        </div>
      </Dialog>
    </div>
  )
}

export default TaiKhoanIndex
