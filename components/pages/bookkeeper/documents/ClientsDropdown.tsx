import Image from 'next/image'
import scss from './styles/CustomDropdown.module.scss'
import { ClientObj } from '@/controllers/clients/types'
import Loader from '@/components/reusables/RotatingLoader'
import { useRef, useEffect, ChangeEvent, MouseEvent, Dispatch, SetStateAction, useState } from 'react'
export default function ClientsDropdown(props: {
    doc: {
        clientSearch: string
        hasSelectedClient?: boolean
        selectedTerms?: {
            value: string,
            label: string
        }
        client: {
            id: number | null,
            last_name: string
            first_name: string
            trade_name: string
            registered_name: string
        }
    }
    err?: string
    loader: boolean
    clients: ClientObj[]
    displayClients: boolean
    
    setDisplayClients: Dispatch<SetStateAction<boolean>>

    handleToggle(dropdown: string): void
    handleClearSelected?: (dropdown: string) => void
    handleChange(event: ChangeEvent<HTMLInputElement>): void
    handleSelectClient(client: { id: null | number, registered_name: string }): void
    
}) {
    const {
        doc,
        err,
        loader,
        clients,
        displayClients,
        
        setDisplayClients,

        handleToggle,
        handleChange,
        handleSelectClient,
        handleClearSelected
    } = props
    // CLICK OUTSIDE
    const useOutsideClick = (callback: () => void) => {
        const ref = useRef<HTMLDivElement>(null)
    
        useEffect(() => {
        const handleClick = () => {
            callback();
        };
    
        document.addEventListener('click', handleClick);
    
        return () => {
            document.removeEventListener('click', handleClick);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }, []);
    
        return ref;
    };
    const handleClickOutside = () => {
        setDisplayClients(false)
    };
    const handleHeaderClick = (event: MouseEvent<HTMLElement>) => {
        event.stopPropagation();
    };
    const ref = useOutsideClick(handleClickOutside)
    const selectedText =
    (doc.client.registered_name || '') ||
    (doc.client.first_name
        ? `${doc.client.first_name} ${doc.client.last_name}`
        : '');

    const displayText = selectedText +
    (doc.client.trade_name ? ` - ${doc.client.trade_name}` : '');
    return (
        <div className={scss.customDropdown} onClick={handleHeaderClick}>
            <div className={scss.dropdownInput + (err ? ' '+scss.err : '')} onClick={() => handleToggle('clients')} ref={ref}>
                {
                    doc.hasSelectedClient ?
                    <div className={scss.erase} onClick={(e) => {
                        e.stopPropagation();
                        handleClearSelected?.('client');
                    }}>
                        <Image src='/svgs/eraser.svg' alt='Erase Icon' priority width={15} height={15} unoptimized={true} />
                    </div>
                    :
                    <div className={scss.arrow +' '+ (displayClients ? scss.open : scss.close)}>
                        <Image src='/svgs/arrowDown.svg' alt='Arrow Down Icon' priority width={12} height={12} unoptimized={true} />
                    </div>
                }
                
                <div className={scss.selected} title={displayText}>
                    {
                        displayText ? displayText :
                        <span className={scss.placeholder}>
                            Search by Client Name or TIN
                        </span>
                    }
                </div>
            </div>
            {
                displayClients &&
                <div className={scss.dropwdownList}>
                    <div className={scss.dropwdownSearch+' '+scss.npt}>
                        <div className={scss.searchIcon}>
                            <Image src='/svgs/search.svg' alt='Search' priority width={12} height={12} unoptimized={true} />
                        </div>
                        <input data-dropdown-search name='clientSearch' placeholder='Search by Client Name or TIN' type='text' value={doc.clientSearch || ''} onChange={handleChange} />
                    </div>
                    {
                        clients?.length ?
                        <ul>
                            {
                                clients.map(client => client.id &&
                                    <li key={client.id} value={client.id} onClick={() => {
                                        setDisplayClients(false)
                                        handleSelectClient(client)
                                    }}>
                                        <strong>
                                            {client.registered_name || (client.first_name+' '+client.last_name)}
                                        </strong>
                                        <p>
                                            {client.trade_name}
                                        </p>
                                    </li>
                                )
                            }
                        </ul>
                        : <p className={scss.noClient}>No client found.</p>
                    }
                    {loader &&  <Loader scss={scss} position='absolute' />}
                </div>
            }
        </div>
    );
}