import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateItemsTable1797782346933 implements MigrationInterface {
    name = 'CreateItemsTable1797782346933'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`items\` (\`id\` int NOT NULL AUTO_INCREMENT, \`sku\` varchar(64) NOT NULL, \`name\` varchar(150) NOT NULL, \`stock\` int NOT NULL DEFAULT '0', \`notes\` text NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_ed4485e4da7cc242cf46db2e3a\` (\`sku\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_ed4485e4da7cc242cf46db2e3a\` ON \`items\``);
        await queryRunner.query(`DROP TABLE \`items\``);
    }

}
