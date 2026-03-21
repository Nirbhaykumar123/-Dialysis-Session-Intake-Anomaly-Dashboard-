import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface Option {
    value: string;
    label: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    required?: boolean;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
    options,
    value,
    onChange,
    placeholder = 'Select an option',
    className,
    required
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = useMemo(() => 
        options.find(opt => opt.value === value),
        [options, value]
    );

    const filteredOptions = useMemo(() => {
        if (!searchTerm) return options;
        const term = searchTerm.toLowerCase();
        return options.filter(opt => 
            opt.label.toLowerCase().includes(term) || 
            opt.value.toLowerCase().includes(term)
        );
    }, [options, searchTerm]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (optionValue: string) => {
        onChange(optionValue);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className={clsx('relative w-full', className)} ref={containerRef}>
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={clsx(
                    'input flex items-center justify-between cursor-pointer transition-all duration-200',
                    isOpen && 'ring-2 ring-blue-100 bg-white shadow-md'
                )}
            >
                <div className="flex items-center flex-1 overflow-hidden">
                    {!isOpen && !value && <span className="text-gray-400 truncate">{placeholder}</span>}
                    {!isOpen && value && <span className="text-gray-900 truncate font-medium">{selectedOption?.label || value}</span>}
                    {isOpen && (
                        <div className="flex items-center w-full">
                            <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                            <input
                                autoFocus
                                type="text"
                                className="bg-transparent border-none focus:ring-0 p-0 w-full text-gray-900 placeholder-gray-400"
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            />
                        </div>
                    )}
                </div>
                <ChevronDown className={clsx('w-5 h-5 text-gray-400 transition-transform duration-200', isOpen && 'rotate-180')} />
            </div>

            {isOpen && (
                <div className="absolute z-[60] w-full mt-2 bg-white/90 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[300px] overflow-y-auto custom-scrollbar">
                    {filteredOptions.length > 0 ? (
                        <div className="p-2 space-y-1">
                            {filteredOptions.map((option) => (
                                <div
                                    key={option.value}
                                    onClick={() => handleSelect(option.value)}
                                    className={clsx(
                                        'flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200',
                                        value === option.value 
                                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                                            : 'hover:bg-blue-50 text-gray-700 hover:text-blue-600'
                                    )}
                                >
                                    <span className="truncate flex-1">{option.label}</span>
                                    {value === option.value && <Check className="w-4 h-4 ml-2" />}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="px-4 py-8 text-center text-gray-500 italic">
                            No patients found
                        </div>
                    )}
                </div>
            )}
            
            {/* Hidden input for form requirement */}
            {required && <input type="hidden" required value={value} />}
        </div>
    );
};
