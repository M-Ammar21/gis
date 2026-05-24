import { FileUp, UploadCloud } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Card, CardContent } from '@/Components/ui/card';

export default function ImportUploader({
    formats,
    isDragging,
    isUploading,
    onClearFiles,
    onDragLeave,
    onDragOver,
    onDrop,
    onFileSelect,
    onPreview,
    selectedFiles,
    selectedFormat,
}) {
    return (
        <Card>
            <CardContent className="p-5">
                <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                        <UploadCloud size={20} />
                    </span>
                    <div>
                        <h2 className="text-base font-semibold text-slate-950">Import SHP / RAR / GeoJSON / CSV</h2>
                        <p className="text-sm text-muted-foreground">Shapefile bisa disertai file style .qml, .sld, .lyr, atau .lyrx.</p>
                    </div>
                </div>
                <div className="mt-5 grid gap-3 md:grid-cols-3">
                    {formats.map((format) => {
                        const Icon = format.icon;

                        return (
                            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3" key={format.id}>
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                                    <Icon className="text-rose-700" size={16} />
                                    {format.name}
                                </div>
                                <p className="mt-2 text-xs leading-5 text-slate-500">{format.description}</p>
                            </div>
                        );
                    })}
                </div>
                <div
                    className={`mt-5 rounded-lg border border-dashed p-8 text-center transition ${
                        isDragging ? 'border-rose-400 bg-rose-50' : 'border-border bg-white'
                    }`}
                    role="button"
                    tabIndex={0}
                    onDragLeave={onDragLeave}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                >
                    <FileUp className="mx-auto text-muted-foreground" size={32} />
                    <p className="mt-3 text-sm font-semibold text-foreground">
                        Drop file di sini atau pilih file Shapefile, RAR, GeoJSON, atau CSV koordinat
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Bisa satu arsip .zip/.rar, atau beberapa file seperti .shp, .dbf, .prj, .cpg, .sbn, .sbx, .qml, .sld, .lyr, .lyrx.
                    </p>
                    <label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-input bg-background px-4 text-sm font-medium shadow-sm transition hover:bg-accent hover:text-accent-foreground">
                        Pilih file
                        <input
                            accept=".zip,.rar,.shp,.shx,.dbf,.prj,.cpg,.sbn,.sbx,.geojson,.json,.csv,.qml,.sld,.lyr,.lyrx"
                            className="sr-only"
                            multiple
                            type="file"
                            onChange={(event) => onFileSelect(event.target.files)}
                        />
                    </label>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                    {selectedFiles.length > 0 && (
                        <Button type="button" variant="outline" onClick={onClearFiles}>
                            Hapus file
                        </Button>
                    )}
                    <Button
                        disabled={selectedFiles.length === 0 || !selectedFormat?.valid || isUploading}
                        type="button"
                        onClick={onPreview}
                    >
                        <UploadCloud size={15} />
                        {isUploading ? 'Membaca file...' : 'Preview otomatis'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
