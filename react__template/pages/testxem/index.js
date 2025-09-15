import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import userService from './nhanvienService';  // This should match the service you create for nguoi_dung

const UserIndex = () => {
    const [user, setUser] = useState({});
    const [users, setUsers] = useState([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedUsers, setSelectedUsers] = useState(null);
    const [userDialog, setUserDialog] = useState(false);
    const [deleteUserDialog, setDeleteUserDialog] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const toast = useRef(null);
    const dt = useRef(null);

    // Fetch all users
    const showData = async () => {
        try {
            const data = await userService.getAllUsers();
            setUsers(data);
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Could not fetch users', life: 3000 });
        }
    };

    useEffect(() => {
        showData();
    }, []);

    // Open the dialog for creating a new user
    const openNew = () => {
        setUser({
            ma_nguoi_dung: null,
            ho_ten: '',
            email: '',
            mat_khau: '',
            so_dien_thoai: '',
            dia_chi: '',
        });
        setSubmitted(false);
        setUserDialog(true);
    };

    // Save user (create or update)
    const saveUser = async () => {
        setSubmitted(true);
        let _users = [...users];
        let _user = { ...user };

        if (_user.ma_nguoi_dung) {
            const index = findIndexById(_user.ma_nguoi_dung);
            if (index !== -1) {
                _users[index] = _user;
                await userService.updateUser(_user);
                toast.current.show({ severity: 'success', summary: 'Success', detail: 'User updated successfully', life: 3000 });
            }
        } else {
            const response = await userService.addUser(_user);
            _user.ma_nguoi_dung = response.ma_nguoi_dung;
            _users.push(_user);
            toast.current.show({ severity: 'success', summary: 'Success', detail: 'User added successfully', life: 3000 });
        }

        setUsers(_users);
        setUserDialog(false);
        setUser({});
    };

    const hideDialog = () => {
        setSubmitted(false);
        setUserDialog(false);
    };

    const hideDeleteUserDialog = () => {
        setDeleteUserDialog(false);
    };

    // Delete user
    const deleteUser = async () => {
        try {
            await userService.deleteUser(user.ma_nguoi_dung);
            setUsers(users.filter(val => val.ma_nguoi_dung !== user.ma_nguoi_dung));
            setDeleteUserDialog(false);
            toast.current.show({ severity: 'success', summary: 'Success', detail: 'User deleted successfully', life: 3000 });
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Could not delete the user', life: 3000 });
        }
    };

    const confirmDeleteUser = (user) => {
        setUser(user);
        setDeleteUserDialog(true);
    };

    // Find user by ID
    const findIndexById = (id) => users.findIndex(user => user.ma_nguoi_dung === id);

    const onInputChange = (e, field) => {
        const value = e.target.value;
        setUser(prevUser => ({
            ...prevUser,
            [field]: value,
        }));
    };

    const exportCSV = () => {
        dt.current.exportCSV();
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <React.Fragment>
                <Button icon="pi pi-pencil" className="mr-2" onClick={() => editUser(rowData)} />
                <Button icon="pi pi-trash" severity="danger" onClick={() => confirmDeleteUser(rowData)} />
            </React.Fragment>
        );
    };

    const editUser = (user) => {
        setUser({ ...user });
        setUserDialog(true);
    };

    const userDialogFooter = (
        <React.Fragment>
            <Button label="Cancel" icon="pi pi-times" outlined onClick={hideDialog} />
            <Button label="Save" icon="pi pi-check" onClick={saveUser} />
        </React.Fragment>
    );

    const deleteUserDialogFooter = (
        <React.Fragment>
            <Button label="No" icon="pi pi-times" outlined onClick={hideDeleteUserDialog} />
            <Button label="Yes" icon="pi pi-check" severity="danger" onClick={deleteUser} />
        </React.Fragment>
    );

    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">User Management</h4>
            <div>
                <Button icon="pi pi-plus" severity="success" onClick={openNew} tooltip="Add User" />
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    onClick={() => setDeleteMultipleUsersDialog(true)}
                    disabled={!selectedUsers || !selectedUsers.length}
                    tooltip="Delete Selected Users"
                />
                <Button icon="pi pi-upload" onClick={exportCSV} tooltip="Export CSV" />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        type="search"
                        onInput={(e) => setGlobalFilter(e.target.value)}
                        placeholder="Search Users"
                    />
                </span>
            </div>
        </div>
    );

    return (
        <div>
            <Toast ref={toast} />
            <div className="card">
                <DataTable
                    ref={dt}
                    value={users}
                    selection={selectedUsers}
                    onSelectionChange={(e) => setSelectedUsers(e.value)}
                    dataKey="ma_nguoi_dung"
                    paginator
                    rows={10}
                    rowsPerPageOptions={[2, 5, 10, 25]}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    globalFilter={globalFilter}
                    header={header}
                >
                    <Column selectionMode="multiple" exportable={false}></Column>
                    <Column field="ma_nguoi_dung" header="ID" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="ho_ten" header="Full Name" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="email" header="Email" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="so_dien_thoai" header="Phone" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="dia_chi" header="Address" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '12rem' }}></Column>
                </DataTable>
            </div>

            <Dialog visible={userDialog} style={{ width: '32rem' }} footer={userDialogFooter} onHide={hideDialog}>
                <div className="field">
                    <label htmlFor="ho_ten">Full Name</label>
                    <InputText id="ho_ten" value={user.ho_ten} onChange={(e) => onInputChange(e, 'ho_ten')} />
                </div>
                <div className="field">
                    <label htmlFor="email">Email</label>
                    <InputText id="email" value={user.email} onChange={(e) => onInputChange(e, 'email')} />
                </div>
                <div className="field">
                    <label htmlFor="mat_khau">Password</label>
                    <InputText id="mat_khau" value={user.mat_khau} onChange={(e) => onInputChange(e, 'mat_khau')} />
                </div>
                <div className="field">
                    <label htmlFor="so_dien_thoai">Phone</label>
                    <InputText id="so_dien_thoai" value={user.so_dien_thoai} onChange={(e) => onInputChange(e, 'so_dien_thoai')} />
                </div>
                <div className="field">
                    <label htmlFor="dia_chi">Address</label>
                    <InputText id="dia_chi" value={user.dia_chi} onChange={(e) => onInputChange(e, 'dia_chi')} />
                </div>
            </Dialog>

            <Dialog visible={deleteUserDialog} style={{ width: '32rem' }} footer={deleteUserDialogFooter} onHide={hideDeleteUserDialog}>
                <div className="confirmation-content">
                    <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: '2rem' }} />
                    <span>Are you sure you want to delete this user?</span>
                </div>
            </Dialog>
        </div>
    );
};

export default UserIndex;
