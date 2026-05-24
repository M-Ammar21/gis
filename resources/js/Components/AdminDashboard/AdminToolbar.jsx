import { Plus, Search, UploadCloud } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';

export default function AdminToolbar({ keyword, onAdd, onImport, onKeywordChange, publication, onPublicationChange }) {
    return (
        <Card>
            <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px] lg:w-[560px]">
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                        <Input className="h-9 pl-9" placeholder="Cari nama, layer, kategori" type="search" value={keyword} onChange={(event) => onKeywordChange(event.target.value)} />
                    </div>
                    <Select value={publication} onValueChange={onPublicationChange}>
                        <SelectTrigger className="h-9 w-full">
                            <SelectValue placeholder="Publikasi" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Semua publikasi</SelectItem>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="review">Review</SelectItem>
                            <SelectItem value="published">Published</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={onImport}>
                        <UploadCloud size={16} />
                        Import
                    </Button>
                    <Button type="button" onClick={onAdd}>
                        <Plus size={16} />
                        Tambah objek
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
