import {
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';

@Entity('items')
export class Item {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 64, unique: true })
    sku: string;

    @Column({ length: 150 })
    name: string;

    @Column({ type: 'int', default: 0 })
    stock: number;

    @Column({ type: 'text', nullable: true })
    notes?: string | null;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}