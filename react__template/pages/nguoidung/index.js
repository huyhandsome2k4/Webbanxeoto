import React, { useState, useEffect, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import daiLyService from './daiLyService';  // Assuming you have this service for dai_ly operations

const DaiLyIndex = () => {
    const [dealer, setDealer] = useState({});
    const [dealers, setDealers] = useState([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [selectedDealers, setSelectedDealers] = useState(null);
    const [dealerDialog, setDealerDialog] = useState(false);
    const [deleteDealerDialog, setDeleteDealerDialog] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const toast = useRef(null);
    const dt = useRef(null);

    // Fetch all dealers
    const showData = async () => {
        try {
            const data = await daiLyService.getAllDealers();
            setDealers(data);
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Could not fetch dealers', life: 3000 });
        }
    };

    useEffect(() => {
        showData();
    }, []);

    // Open the dialog for creating a new dealer
    const openNew = () => {
        setDealer({
            ma_dai_ly: null,
            ten_dai_ly: '',
            email: '',
            so_dien_thoai: '',
            dia_chi: '',
        });
        setSubmitted(false);
        setDealerDialog(true);
    };

    // Save dealer (create or update)
    const saveDealer = async () => {
        setSubmitted(true);
        let _dealers = [...dealers];
        let _dealer = { ...dealer };

        if (_dealer.ma_dai_ly) {
            const index = findIndexById(_dealer.ma_dai_ly);
            if (index !== -1) {
                _dealers[index] = _dealer;
                await daiLyService.updateDealer(_dealer);
                toast.current.show({ severity: 'success', summary: 'Success', detail: 'Dealer updated successfully', life: 3000 });
            }
        } else {
            const response = await daiLyService.addDealer(_dealer);
            _dealer.ma_dai_ly = response.ma_dai_ly;
            _dealers.push(_dealer);
            toast.current.show({ severity: 'success', summary: 'Success', detail: 'Dealer added successfully', life: 3000 });
        }

        setDealers(_dealers);
        setDealerDialog(false);
        setDealer({});
    };

    const hideDialog = () => {
        setSubmitted(false);
        setDealerDialog(false);
    };

    const hideDeleteDealerDialog = () => {
        setDeleteDealerDialog(false);
    };

    // Delete dealer
    const deleteDealer = async () => {
        try {
            await daiLyService.deleteDealer(dealer.ma_dai_ly);
            setDealers(dealers.filter(val => val.ma_dai_ly !== dealer.ma_dai_ly));
            setDeleteDealerDialog(false);
            toast.current.show({ severity: 'success', summary: 'Success', detail: 'Dealer deleted successfully', life: 3000 });
        } catch (error) {
            toast.current.show({ severity: 'error', summary: 'Error', detail: 'Could not delete the dealer', life: 3000 });
        }
    };

    const confirmDeleteDealer = (dealer) => {
        setDealer(dealer);
        setDeleteDealerDialog(true);
    };

    // Find dealer by ID
    const findIndexById = (id) => dealers.findIndex(dealer => dealer.ma_dai_ly === id);

    const onInputChange = (e, field) => {
        const value = e.target.value;
        setDealer(prevDealer => ({
            ...prevDealer,
            [field]: value,
        }));
    };

    const exportCSV = () => {
        dt.current.exportCSV();
    };

    const actionBodyTemplate = (rowData) => {
        return (
            <React.Fragment>
                <Button icon="pi pi-pencil" className="mr-2" onClick={() => editDealer(rowData)} />
                <Button icon="pi pi-trash" severity="danger" onClick={() => confirmDeleteDealer(rowData)} />
            </React.Fragment>
        );
    };

    const editDealer = (dealer) => {
        setDealer({ ...dealer });
        setDealerDialog(true);
    };

    const dealerDialogFooter = (
        <React.Fragment>
            <Button label="Cancel" icon="pi pi-times" outlined onClick={hideDialog} />
            <Button label="Save" icon="pi pi-check" onClick={saveDealer} />
        </React.Fragment>
    );

    const deleteDealerDialogFooter = (
        <React.Fragment>
            <Button label="No" icon="pi pi-times" outlined onClick={hideDeleteDealerDialog} />
            <Button label="Yes" icon="pi pi-check" severity="danger" onClick={deleteDealer} />
        </React.Fragment>
    );

    const header = (
        <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
            <h4 className="m-0">Dealer Management</h4>
            <div>
                <Button icon="pi pi-plus" severity="success" onClick={openNew} tooltip="Add Dealer" />
                <Button
                    icon="pi pi-trash"
                    severity="danger"
                    onClick={() => setDeleteMultipleDealersDialog(true)}
                    disabled={!selectedDealers || !selectedDealers.length}
                    tooltip="Delete Selected Dealers"
                />
                <Button icon="pi pi-upload" onClick={exportCSV} tooltip="Export CSV" />
                <span className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                        type="search"
                        onInput={(e) => setGlobalFilter(e.target.value)}
                        placeholder="Search Dealers"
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
                    value={dealers}
                    selection={selectedDealers}
                    onSelectionChange={(e) => setSelectedDealers(e.value)}
                    dataKey="ma_dai_ly"
                    paginator
                    rows={10}
                    rowsPerPageOptions={[2, 5, 10, 25]}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    globalFilter={globalFilter}
                    header={header}
                >
                    <Column selectionMode="multiple" exportable={false}></Column>
                    <Column field="ma_dai_ly" header="ID" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="ten_dai_ly" header="Dealer Name" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="email" header="Email" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="so_dien_thoai" header="Phone" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column field="dia_chi" header="Address" sortable style={{ minWidth: '12rem' }}></Column>
                    <Column body={actionBodyTemplate} exportable={false} style={{ minWidth: '12rem' }}></Column>
                </DataTable>
            </div>

            <Dialog visible={dealerDialog} style={{ width: '32rem' }} footer={dealerDialogFooter} onHide={hideDialog}>
                <div className="field">
                    <label htmlFor="ten_dai_ly">Dealer Name</label>
                    <InputText id="ten_dai_ly" value={dealer.ten_dai_ly} onChange={(e) => onInputChange(e, 'ten_dai_ly')} />
                </div>
                <div className="field">
                    <label htmlFor="email">Email</label>
                    <InputText id="email" value={dealer.email} onChange={(e) => onInputChange(e, 'email')} />
                </div>
                <div className="field">
                    <label htmlFor="so_dien_thoai">Phone</label>
                    <InputText id="so_dien_thoai" value={dealer.so_dien_thoai} onChange={(e) => onInputChange(e, 'so_dien_thoai')} />
                </div>
                <div className="field">
                    <label htmlFor="dia_chi">Address</label>
                    <InputText id="dia_chi" value={dealer.dia_chi} onChange={(e) => onInputChange(e, 'dia_chi')} />
                </div>
            </Dialog>

            <Dialog visible={deleteDealerDialog} style={{ width: '32rem' }} footer={deleteDealerDialogFooter} onHide={hideDeleteDealerDialog}>
                <div className="confirmation-content">
                    <i className="pi pi-exclamation-triangle mr-3" style={{ fontSize: '2rem' }} />
                    <span>Are you sure you want to delete this dealer?</span>
                </div>
            </Dialog>
        </div>
    );
};

export default DaiLyIndex;
